import { Card, CardContent } from "@/components/ui/card";

function StatCard({ title, value, unit, icon: Icon, color }) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="space-y-4">

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {title}
          </p>

          <div className={`rounded-xl p-2 ${color}`}>
            <Icon size={20} />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <h2 className="text-3xl font-bold tracking-tight">
            {value ?? "--"}
          </h2>

          <span className="text-xs text-muted-foreground">
            {unit}
          </span>
        </div>

      </CardContent>
    </Card>
  );
}

export default StatCard;