import { useEffect, useState } from "react";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    ClipboardList,
    ChartNoAxesCombined
} from "lucide-react";

import Navbar from "../src/components/Navbar";
import StatCard from "../src/components/StatCard";
import GlucoseChart from "../src/components/GlucoseChart";

import api from "../services/api";

import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
    Tabs,
    TabsList,
    TabsTrigger
} from "@/components/ui/tabs";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";

const slotLabels = {
    morning: "Morning (fasting)",
    breakfast: "After breakfast",
    lunch: "After lunch",
    dinner: "After dinner"
};

function Reports() {

    const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
    });

    const [date, setDate] = useState(today);
    const [type, setType] = useState("daily");
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const fetchReport = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/reports", {
                    params: {
                        type,
                        date
                    }
                });

                if (active) {
                    setReport(response.data);
                }

            } catch {
                if (active) {
                    setError("Unable to load report. Please try again.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchReport();

        return () => {
            active = false;
        };

    }, [date, type]);

    const summary = report?.summary;

    const formatDate = (date) => {
        return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="min-h-screen bg-slate-50">

            <Navbar />

            <main className="mx-auto max-w-6xl space-y-7 px-5 py-8">

                <div className="flex flex-wrap items-center justify-between gap-4">

                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Reports
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Explore your glucose history and trends.
                        </p>
                    </div>

                    <Input
                        type="date"
                        aria-label="Select report date"
                        className="w-44 bg-white"
                        value={date}
                        max={today}
                        onChange={(e) => {
                            if (e.target.value) {
                                setDate(e.target.value);
                            }
                        }}
                    />

                </div>

                <Tabs value={type} onValueChange={setType}>
                    <TabsList className="h-auto flex-wrap">

                        <TabsTrigger value="daily">
                            Daily
                        </TabsTrigger>

                        <TabsTrigger value="mtd">
                            Month to Date
                        </TabsTrigger>

                        <TabsTrigger value="monthly">
                            Previous Month
                        </TabsTrigger>

                    </TabsList>
                </Tabs>

                {error ? (

                    <p className="text-red-600">{error}</p>

                ) : loading || (report && report.type !== type) ? (

                    <div className="space-y-5">
                        <Skeleton className="h-32 rounded-xl" />
                        <Skeleton className="h-72 rounded-xl" />
                    </div>

                ) : report && (

                    <>
                        <p className="text-sm text-muted-foreground">
                            {formatDate(report.startDate)}

                            {type !== "daily" &&
                                ` – ${formatDate(report.endDate)}`}
                        </p>

                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                            <StatCard
                                title="Average"
                                value={summary.average?.toFixed(1)}
                                unit="mg/dl"
                                icon={Activity}
                                color="bg-violet-100 text-violet-600"
                            />

                            <StatCard
                                title="Highest"
                                value={summary.highest}
                                unit="mg/dl"
                                icon={TrendingUp}
                                color="bg-orange-100 text-orange-600"
                            />

                            <StatCard
                                title="Lowest"
                                value={summary.lowest}
                                unit="mg/dl"
                                icon={TrendingDown}
                                color="bg-blue-100 text-blue-600"
                            />

                            <StatCard
                                title="Total Readings"
                                value={summary.count}
                                unit=""
                                icon={ClipboardList}
                                color="bg-emerald-100 text-emerald-600"
                            />

                        </div>

                        {summary.count === 0 ? (

                            <Card className="border-0 shadow-sm">
                                <CardContent className="flex flex-col items-center gap-3 py-16">

                                    <ChartNoAxesCombined className="size-12 text-violet-400" />

                                    <h3 className="text-lg font-semibold">
                                        No readings yet
                                    </h3>

                                    <p className="text-sm text-muted-foreground">
                                        Try another date or add your first reading.
                                    </p>

                                </CardContent>
                            </Card>

                        ) : type === "daily" ? (

                            <Card className="border-0 shadow-sm">

                                <CardHeader>
                                    <CardTitle>Daily Readings</CardTitle>
                                </CardHeader>

                                <CardContent>

                                    {report.readings.map((reading) => (
                                        <div
                                            key={reading.id}
                                            className="flex items-center justify-between border-b py-4 last:border-0"
                                        >

                                            <span className="font-medium">
                                                {slotLabels[reading.slot]}
                                            </span>

                                            <span className="font-semibold text-violet-600">
                                                {reading.value} mg/dl
                                            </span>

                                        </div>
                                    ))}

                                </CardContent>

                            </Card>

                        ) : (

                            <GlucoseChart data={report.trends} />

                        )}

                    </>
                )}

            </main>
        </div>
    );
}

export default Reports;