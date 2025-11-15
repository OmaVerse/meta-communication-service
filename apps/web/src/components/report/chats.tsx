"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useReport } from "@/store";
import { formatDate } from "@/lib/helper";

export const description = "An interactive bar chart showing chats report";

const chartConfig = {
  views: {
    label: "Chats",
  },
  open: {
    label: "Open",
    color: "var(--chart-1)",
  },
  assigned: {
    label: "Assigned",
    color: "var(--chart-2)",
  },
  closed: {
    label: "Closed",
    color: "var(--chart-3)",
  },
  delayed: {
    label: "Delayed",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

export default function ChatReport() {
  const [activeChart, setActiveChart] =
    React.useState<keyof typeof chartConfig>("open");
  const { dateRange, report } = useReport();
  const chartData = report?.chats;

  const total = React.useMemo(
    () => ({
      open: chartData.reduce((acc, curr) => acc + curr.open, 0),
      assigned: chartData.reduce((acc, curr) => acc + curr.assigned, 0),
      closed: chartData.reduce((acc, curr) => acc + curr.closed, 0),
      delayed: chartData.reduce((acc, curr) => acc + curr.delayed, 0),
    }),
    [chartData]
  );

  return (
    <Card className="py-0">
      <CardHeader className="flex flex-col items-stretch border-b !p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:!py-0">
          <CardTitle>Chats</CardTitle>
          <CardDescription>
            Showing total chats from {formatDate(dateRange?.from || new Date())}{" "}
            to {formatDate(dateRange?.to || new Date())}
          </CardDescription>
        </div>
        <div className="flex">
          {["open", "assigned", "closed", "delayed"].map((key) => {
            const chart = key as keyof typeof chartConfig;
            return (
              <button
                key={chart}
                data-active={activeChart === chart}
                className="data-[active=true]:bg-secondary relative z-30 flex flex-1 flex-col justify-center gap-1 min-w-32 border-t px-6 py-4 text-left even:border-l sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
                onClick={() => setActiveChart(chart)}
              >
                <span className="text-muted-foreground text-xs">
                  {chartConfig[chart].label}
                </span>
                <span className="text-lg leading-none font-bold sm:text-3xl">
                  {total[key as keyof typeof total].toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <BarChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-[150px]"
                  nameKey="chats"
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                  }}
                  color=""
                />
              }
            />
            <Bar dataKey={activeChart} fill={`var(--color-${activeChart})`} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
