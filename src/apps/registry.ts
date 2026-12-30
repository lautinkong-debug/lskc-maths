import CirclePropertiesThumbnail from "./circle-properties/Thumbnail";
import ClassroomGamesThumbnail from "./classroom-games/Thumbnail";
import LinearEquationsThumbnail from "./linear-equations/Thumbnail";
import type { ComponentType } from "react";
import type { Level, Strand } from "@/lib/constants";
import {
  copy,
  circleCopy,
  classroomGamesCopy,
  errorsInMeasurementCopy,
  mathsRallyCopy,
} from "@/lib/copy";
import ErrorsInMeasurementThumbnail from "./errors-in-measurement/Thumbnail";
import MathsRallyThumbnail from "./maths-rally/Thumbnail";
import QuadraticThumbnail from "./quadratic-explorer/Thumbnail";
import UnitCircleThumbnail from "./unit-circle/Thumbnail";
import InequalityThumbnail from "./inequality-number-line/Thumbnail";
import DirectedNumbersThumbnail from "./directed-numbers/Thumbnail";
import StatisticalChartsThumbnail from "./statistical-charts/Thumbnail";
import SimilarityThumbnail from "./similarity/Thumbnail";
import CongruenceThumbnail from "./congruence/Thumbnail";
import SurfaceAreaThumbnail from "./surface-area/Thumbnail";

import PolynomialsThumbnail from "./polynomials/Thumbnail";

import AlgebraSimplificationThumbnail from "./algebra-simplification/Thumbnail";

import EquationVillageThumbnail from "./equation-village/Thumbnail";

export interface AppEntry {
  slug: string;
  title: string;
  topic: string;
  /** Chapter codes from the shared Mistakes Book textbook catalogue. */
  topicCodes: readonly string[];
  levels: readonly Level[];
  strand: Strand;
  summary: string;
  thumbnail: ComponentType<{ className?: string }>;
  load: () => Promise<{ default: ComponentType }>;
}

/** The index and detail route both use this list. New apps register here. */
export const appRegistry: readonly AppEntry[] = [
  {
    slug: "classroom-games",
    title: classroomGamesCopy.title,
    topic: classroomGamesCopy.topic,
    topicCodes: ["1A01", "1A03", "1A04", "1A07", "1A09", "2A04"],
    levels: ["F1", "F2", "F3", "F4", "F5", "F6"],
    strand: "number-algebra",
    summary: classroomGamesCopy.summary,
    thumbnail: ClassroomGamesThumbnail,
    load: () => import("./classroom-games"),
  },
  {
    slug: "circle-properties",
    topicCodes: ["Ch16"],
    title: circleCopy.title,
    topic: circleCopy.topic,
    levels: ["F5"],
    strand: "measures-shape-space",
    summary: circleCopy.summary,
    thumbnail: CirclePropertiesThumbnail,
    load: () => import("./circle-properties"),
  },
  {
    slug: "linear-equations",
    topicCodes: ["1A04"],
    title: copy.linearEquations.title,
    topic: copy.linearEquations.topic,
    levels: ["F1"],
    strand: "number-algebra",
    summary: copy.linearEquations.summary,
    thumbnail: LinearEquationsThumbnail,
    load: () => import("./linear-equations"),
  },
  {
    slug: "equation-village",
    topicCodes: ["1A04"],
    title: copy.equationVillage.title,
    topic: copy.equationVillage.topic,
    levels: ["F1"],
    strand: "number-algebra",
    summary: copy.equationVillage.summary,
    thumbnail: EquationVillageThumbnail,
    load: () => import("./equation-village"),
  },
  {
    slug: "algebra-simplification",
    topicCodes: ["1A03"],
    title: copy.algebraSimplification.title,
    topic: copy.algebraSimplification.topic,
    levels: ["F1"],
    strand: "number-algebra",
    summary: copy.algebraSimplification.summary,
    thumbnail: AlgebraSimplificationThumbnail,
    load: () => import("./algebra-simplification"),
  },
  {
    slug: "polynomials",
    topicCodes: ["1A10"],
    title: copy.polynomials.title,
    topic: copy.polynomials.topic,
    levels: ["F1"],
    strand: "number-algebra",
    summary: copy.polynomials.summary,
    thumbnail: PolynomialsThumbnail,
    load: () => import("./polynomials"),
  },
  {
    slug: "surface-area",
    topicCodes: ["1A09"],
    title: copy.surfaceArea.title,
    topic: copy.surfaceArea.topic,
    levels: ["F1"],
    strand: "measures-shape-space",
    summary: copy.surfaceArea.summary,
    thumbnail: SurfaceAreaThumbnail,
    load: () => import("./surface-area"),
  },
  {
    slug: "errors-in-measurement",
    topicCodes: ["2A01"],
    title: errorsInMeasurementCopy.title,
    topic: errorsInMeasurementCopy.topic,
    levels: ["F2"],
    strand: "measures-shape-space",
    summary: errorsInMeasurementCopy.summary,
    thumbnail: ErrorsInMeasurementThumbnail,
    load: () => import("./errors-in-measurement"),
  },
  {
    slug: "congruence",
    topicCodes: ["2A05"],
    title: copy.congruence.title,
    topic: copy.congruence.topic,
    levels: ["F2"],
    strand: "measures-shape-space",
    summary: copy.congruence.summary,
    thumbnail: CongruenceThumbnail,
    load: () => import("./congruence"),
  },
  {
    slug: "similarity",
    topicCodes: ["2B08"],
    title: copy.similarity.title,
    topic: copy.similarity.topic,
    levels: ["F2"],
    strand: "measures-shape-space",
    summary: copy.similarity.summary,
    thumbnail: SimilarityThumbnail,
    load: () => import("./similarity"),
  },
  {
    slug: "statistical-charts",
    topicCodes: ["2A06"],
    title: copy.statisticalCharts.title,
    topic: copy.statisticalCharts.topic,
    levels: ["F2"],
    strand: "data-handling",
    summary: copy.statisticalCharts.summary,
    thumbnail: StatisticalChartsThumbnail,
    load: () => import("./statistical-charts"),
  },
  {
    slug: "maths-rally",
    topicCodes: ["1A00", "1A01", "1A02"],
    title: mathsRallyCopy.title,
    topic: mathsRallyCopy.topic,
    levels: ["F1"],
    strand: "number-algebra",
    summary: mathsRallyCopy.summary,
    thumbnail: MathsRallyThumbnail,
    load: () => import("./maths-rally"),
  },
  {
    slug: "directed-numbers",
    topicCodes: ["1A02"],
    title: copy.apps.directedNumbers.title,
    topic: copy.apps.directedNumbers.topic,
    levels: ["F1"],
    strand: "number-algebra",
    summary: copy.apps.directedNumbers.summary,
    thumbnail: DirectedNumbersThumbnail,
    load: () => import("./directed-numbers"),
  },
  {
    slug: "quadratic-explorer",
    topicCodes: ["Ch4"],
    title: copy.apps.quadratic.title,
    topic: copy.apps.quadratic.topic,
    levels: ["F4", "F5", "F6"],
    strand: "number-algebra",
    summary: copy.apps.quadratic.summary,
    thumbnail: QuadraticThumbnail,
    load: () => import("./quadratic-explorer"),
  },
  {
    slug: "unit-circle",
    topicCodes: ["Ch6"],
    title: copy.apps.unitCircle.title,
    topic: copy.apps.unitCircle.topic,
    levels: ["F4", "F5", "F6"],
    strand: "measures-shape-space",
    summary: copy.apps.unitCircle.summary,
    thumbnail: UnitCircleThumbnail,
    load: () => import("./unit-circle"),
  },
  {
    slug: "inequality-number-line",
    topicCodes: ["3A03", "Ch13"],
    title: copy.apps.inequality.title,
    topic: copy.apps.inequality.topic,
    levels: ["F3", "F4", "F5", "F6"],
    strand: "number-algebra",
    summary: copy.apps.inequality.summary,
    thumbnail: InequalityThumbnail,
    load: () => import("./inequality-number-line"),
  },
];

export function getApp(slug: string): AppEntry | undefined {
  return appRegistry.find((app) => app.slug === slug);
}
