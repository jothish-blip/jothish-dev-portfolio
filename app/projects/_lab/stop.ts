// Positions are in model coordinates. Each stop links to an original capture.
type Stop = {
  point: [number, number, number];
  title: string;
  note: string;
  shot: number;
  pitch: number;
};
export function at(
  point: Stop["point"],
  title: string,
  note: string,
  shot: number,
  pitch = 0.38,
): Stop {
  return { point, title, note, shot, pitch };
}
