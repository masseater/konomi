import { runner } from "@r_masseater/workers-otel/workers-tracing/effect";
import { Layer } from "effect";

export const runRequest = runner(Layer.empty);
