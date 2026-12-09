import { runner } from "@r_masseater/masseater-utils/workers-tracing/effect";
import { Layer } from "effect";

export const runRequest = runner(Layer.empty);
