import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from "chart.js";

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

export class BarChart implements ComponentFramework.StandardControl<IInputs, IOutputs> {
  private canvas: HTMLCanvasElement;
  private chart: Chart | null = null;
  private container: HTMLDivElement;

  public init(
    context: ComponentFramework.Context<IInputs>,
    notifyOutputChanged: () => void,
    state: ComponentFramework.Dictionary,
    container: HTMLDivElement
  ): void {
    this.container = container;
    // this.container.style.cssText = "width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#1e1e2e;border-radius:12px;padding:16px;box-sizing:border-box;";
    this.container.style.cssText = "width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;";

    this.canvas = document.createElement("canvas");
    this.container.appendChild(this.canvas);
  }

  public updateView(context: ComponentFramework.Context<IInputs>): void {
    const rawData = context.parameters.chartData.raw || "[]";
    const fontColor = context.parameters.fontColor.raw || "#ffffff";
    const fontSize = context.parameters.fontSize.raw || 13;
    const fontFamily = context.parameters.fontFamily.raw || "sans-serif";

    let chartData: { label: string; value: number; color: string }[] = [];
    try {
      chartData = JSON.parse(rawData);
    } catch {
      return;
    }

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.canvas, {
      type: "bar",
      data: {
        labels: chartData.map(d => d.label),
        datasets: [{
          data: chartData.map(d => d.value),
          backgroundColor: chartData.map(d => d.color),
          borderRadius: 20,
          borderSkipped: false,
        }],
      },
      options: {
        indexAxis: "y", // horizontal bars
        responsive: true,
        scales: {
          x: {
            display: false,
            max: 100,
          },
          y: {
            ticks: {
              color: fontColor,
              font: { size: fontSize, family: fontFamily },
            },
            grid: { display: false },
            border: { display: false },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.raw}%`,
            },
          },
        },
        layout: {
          padding: { right: 40 },
        },
      },
      plugins: [{
        id: "percentageLabels",
        afterDraw(chart) {
          const { ctx } = chart;
          chart.data.datasets.forEach((dataset, i) => {
            const meta = chart.getDatasetMeta(i);
            meta.data.forEach((bar, index) => {
              const value = dataset.data[index];
              ctx.save();
              ctx.font = `bold ${fontSize}px ${fontFamily}`;
              ctx.fillStyle = fontColor;
              ctx.textAlign = "left";
              ctx.textBaseline = "middle";
              ctx.fillText(`${value}%`, bar.x + 8, bar.y);
              ctx.restore();
            });
          });
        },
      }],
    });
  }

  public getOutputs(): IOutputs {
    return {};
  }

  public destroy(): void {
    if (this.chart) this.chart.destroy();
  }
}