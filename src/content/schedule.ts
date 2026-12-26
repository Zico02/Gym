// EXAMPLE SCHEDULE: replace with the real classes, then set `isExample` to false.
export const isExample = true;
export type ClassKey = "strength" | "hiit" | "mobility" | "cardio";

/** day: 0 = Monday … 6 = Sunday */
export const classes: { day: number; time: string; key: ClassKey }[] = [
  { day: 0, time: "07:30", key: "mobility" }, { day: 0, time: "19:00", key: "strength" },
  { day: 1, time: "12:30", key: "cardio" }, { day: 1, time: "19:00", key: "hiit" },
  { day: 2, time: "07:30", key: "mobility" }, { day: 2, time: "19:00", key: "strength" },
  { day: 3, time: "12:30", key: "cardio" }, { day: 3, time: "19:00", key: "hiit" },
  { day: 4, time: "19:00", key: "strength" },
  { day: 5, time: "10:00", key: "hiit" }, { day: 5, time: "11:30", key: "mobility" },
];
