import type { Metadata } from "next";
import { CarsView } from "@/features/cars";

export const metadata: Metadata = { title: "Cars" };

/** Search every car on the platform. */
export default function CarsPage() {
  return <CarsView />;
}
