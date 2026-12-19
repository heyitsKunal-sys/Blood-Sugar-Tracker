import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from "@/components/ui/card";

function GlucoseChart({ data }) {
  return (
    <Card className="border-0 shadow-sm">

      <CardHeader>
        <CardTitle>Glucose Trends</CardTitle>

        <CardDescription>
          Average glucose reading for each recorded day
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="h-72 w-full">

          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 15, bottom: 5, left: 0 }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="date"
                tickFormatter={(date) => date.slice(8, 10)}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12 }}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12 }}
                width={45}
                unit=""
              />

              <Tooltip
                formatter={(value) => [
                  `${Number(value).toFixed(1)} mg/dl`,
                  "Average"
                ]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0"
                }}
              />

              <Line
                type="linear"
                dataKey="average"
                stroke="#7c3aed"
                strokeWidth={3}
                dot={{
                  fill: "#7c3aed",
                  r: 4
                }}
                activeDot={{ r: 6 }}
              />

            </LineChart>
          </ResponsiveContainer>

        </div>
      </CardContent>

    </Card>
  );
}

export default GlucoseChart;