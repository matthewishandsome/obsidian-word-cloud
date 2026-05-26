declare module "wordcloud" {
  interface WordCloudOptions {
    list: [string, number][];
    gridSize?: number;
    weightFactor?: number | ((weight: number) => number);
    fontFamily?: string;
    fontWeight?: string | number | ((word: string, weight: number) => string);
    color?: string | ((word: string, weight: number, fontSize: number) => string);
    minSize?: number;
    rotateRatio?: number;
    rotationSteps?: number;
    backgroundColor?: string;
    shuffle?: boolean;
    drawOutOfBound?: boolean;
    click?: (item: [string, number], dimension: object, event: MouseEvent) => void;
    hover?: (item: [string, number] | null, dimension: object | undefined, event: MouseEvent) => void;
  }

  function WordCloud(
    element: HTMLCanvasElement | HTMLElement | Array<HTMLCanvasElement | HTMLElement>,
    options: WordCloudOptions
  ): void;

  export default WordCloud;
}
