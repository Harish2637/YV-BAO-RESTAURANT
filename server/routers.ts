import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { ownerProcedure, publicProcedure, router } from "./_core/trpc";
import { createOwnerAccount, deleteFoodItem, ensureFoodMenuSeeded, getFoodItem, getOwnerAccount, insertFoodItem, listFoodItems, updateFoodItem, updateOwnerAccount } from "./menuDb";
import { clearOwnerSession, getOwnerBootstrapCredentials, getOwnerSession, hashOwnerPassword, setOwnerSession, validateOwnerPassword } from "./ownerAuth";
import { storagePut } from "./storage";

const foodInput = z.object({
  foodName: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1).max(2000),
  price: z.number().int().min(0).max(100000),
  category: z.string().trim().min(1).max(120),
  dietaryTag: z.enum(["Veg", "Non-Veg"]),
  availability: z.boolean().default(true),
  imageData: z.string().max(12_000_000).optional(),
});

const idInput = z.object({ id: z.number().int().positive() });

function imageSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "food-item";
}

async function persistImage(imageData: string | undefined, foodName: string) {
  if (!imageData) return null;
  const match = imageData.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/);
  if (!match) throw new TRPCError({ code: "BAD_REQUEST", message: "Upload a PNG, JPG, or WebP image." });
  const [, contentType, encoded] = match;
  const buffer = Buffer.from(encoded, "base64");
  if (buffer.length > 8 * 1024 * 1024) {
    throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Food images must be 8 MB or smaller." });
  }
  const stored = await storagePut(`yv-menu/${imageSlug(foodName)}.webp`, buffer, contentType === "image/jpg" ? "image/jpeg" : contentType);
  return stored;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  owner: router({
    login: publicProcedure.input(z.object({ username: z.string().trim().min(1).max(80), password: z.string().min(1).max(200) })).mutation(async ({ input, ctx }) => {
      const bootstrap = getOwnerBootstrapCredentials();
      let account = await getOwnerAccount(input.username);
      if (!account) {
        if (input.username !== bootstrap.username || input.password !== bootstrap.initialPassword) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid owner username or password." });
        }
        await createOwnerAccount(input.username, hashOwnerPassword(input.password));
        account = await getOwnerAccount(input.username);
      }
      if (!account || !validateOwnerPassword(input.password, account.passwordHash)) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid owner username or password." });
      }
      setOwnerSession(ctx.res, account.username);
      return { success: true, username: account.username } as const;
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      clearOwnerSession(ctx.res);
      return { success: true } as const;
    }),
    me: publicProcedure.query(({ ctx }) => {
      const ownerSession = getOwnerSession(ctx.req);
      return ownerSession ? { username: ownerSession.username } : null;
    }),
    changeCredentials: ownerProcedure.input(z.object({ currentPassword: z.string().min(1).max(200), username: z.string().trim().min(1).max(80), newPassword: z.string().min(8).max(200) })).mutation(async ({ input, ctx }) => {
      const currentUsername = ctx.ownerSession.username;
      const account = await getOwnerAccount(currentUsername);
      if (!account || !validateOwnerPassword(input.currentPassword, account.passwordHash)) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Current password is incorrect." });
      }
      const existing = await getOwnerAccount(input.username);
      if (existing && input.username !== currentUsername) {
        throw new TRPCError({ code: "CONFLICT", message: "That username is already in use." });
      }
      await updateOwnerAccount(currentUsername, input.username, hashOwnerPassword(input.newPassword));
      setOwnerSession(ctx.res, input.username);
      return { success: true, username: input.username } as const;
    }),
  }),
  menu: router({
    listPublic: publicProcedure.query(async () => { await ensureFoodMenuSeeded(); return listFoodItems({ availableOnly: true }); }),
    list: ownerProcedure.input(z.object({ search: z.string().optional(), category: z.string().optional() }).optional()).query(async ({ input }) => { await ensureFoodMenuSeeded(); return listFoodItems(input); }),
    create: ownerProcedure.input(foodInput).mutation(async ({ input }) => {
      const stored = await persistImage(input.imageData, input.foodName);
      const { imageData: _imageData, ...fields } = input;
      return insertFoodItem({ ...fields, imageUrl: stored?.url ?? null, imageKey: stored?.key ?? null });
    }),
    update: ownerProcedure.input(idInput.merge(foodInput.partial())).mutation(async ({ input }) => {
      const current = await getFoodItem(input.id);
      if (!current) throw new TRPCError({ code: "NOT_FOUND", message: "Food item not found." });
      const stored = await persistImage(input.imageData, input.foodName ?? current.foodName);
      const { id, imageData: _imageData, ...fields } = input;
      return updateFoodItem(id, stored ? { ...fields, imageUrl: stored.url, imageKey: stored.key } : fields);
    }),
    remove: ownerProcedure.input(idInput).mutation(({ input }) => deleteFoodItem(input.id)),
    toggleAvailability: ownerProcedure.input(idInput.extend({ availability: z.boolean() })).mutation(({ input }) => updateFoodItem(input.id, { availability: input.availability })),
  }),
});

export type AppRouter = typeof appRouter;
