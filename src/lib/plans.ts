import { cache } from "react";
import { db } from "./db";

export const getPlans = cache(() => db().plan.findMany({ orderBy: { months: "asc" }, select: { code: true, months: true, price: true } }));
