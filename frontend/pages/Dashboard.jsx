import { useEffect, useState } from "react";
import { toast } from "sonner";
import ReadingForm from "../src/components/ReadingForm";
import DeleteReading from "../src/components/DeleteReading";

import {
    HeartPulse,
    LogOut,
    TrendingUp,
    TrendingDown,
    Activity,
    ClipboardList,
    Plus,
    Pencil,
    Trash2
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";

import StatCard from "../src/components/StatCard";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../src/components/Navbar";

const slots = [
    { value: "morning", label: "Morning (fasting)" },
    { value: "breakfast", label: "After breakfast" },
    { value: "lunch", label: "After lunch" },
    { value: "dinner", label: "After dinner" }
];

function Dashboard() {
    const { logout } = useAuth();

    const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
    });

    const [date, setDate] = useState(today);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [editingReading, setEditingReading] = useState(null);

    const [deletingReading, setDeletingReading] = useState(null);

    const [initialSlot, setInitialSlot] = useState("");

    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        let active = true;

        const fetchReport = async () => {
            setLoading(true);
            setError("");
            setReport(null);

            try {
                const response = await api.get("/reports", {
                    params: {
                        type: "daily",
                        date
                    }
                });

                if (active) {
                    setReport(response.data);
                }
            } catch {
                if (active) {
                    setError("Unable to load readings.");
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
    }, [date, refresh]);

    const summary = report?.summary;
    const readings = report?.readings || [];

    const handleLogout = async () => {
        try {
            await logout();
            toast.success("Logged out successfully");
        } catch {
            toast.error("Logout failed");
        }
    };
    const openAddForm = (slot = "") => {
        setEditingReading(null);
        setInitialSlot(slot);
        setShowForm(true);
    };

    const openEditForm = (reading) => {
        setEditingReading(reading);
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingReading(null);
        setInitialSlot("");
    };

    const refreshDashboard = (newDate) => {
        if (newDate) {
            setDate(newDate);
        }

        setRefresh((prev) => prev + 1);
    };

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Navbar */}

            <Navbar />

            <main className="mx-auto max-w-6xl space-y-7 px-5 py-8">

                {/* Heading */}

                <div className="flex flex-wrap items-center gap-3">

                    <Input
                        type="date"
                        aria-label="Select report date"
                        value={date}
                        max={today}
                        onChange={(e) => {
                            if (e.target.value) {
                                setDate(e.target.value);
                            }
                        }}
                        className="w-44 bg-white"
                    />

                    <Button
                        onClick={() => openAddForm()}
                        className="bg-violet-600 hover:bg-violet-700"
                    >
                        <Plus size={18} />
                        Add Reading
                    </Button>


                </div>

                {loading ? (
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((item) => (
                            <Skeleton key={item} className="h-36 rounded-xl" />
                        ))}
                    </div>
                ) : error ? (
                    <p className="text-red-600">{error}</p>
                ) : (
                    <>
                        {/* Statistics */}

                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                            <StatCard
                                title="Average"
                                value={summary?.average?.toFixed(1)}
                                unit="mg/dl"
                                icon={Activity}
                                color="bg-violet-100 text-violet-600"
                            />

                            <StatCard
                                title="Highest"
                                value={summary?.highest}
                                unit="mg/dl"
                                icon={TrendingUp}
                                color="bg-orange-100 text-orange-600"
                            />

                            <StatCard
                                title="Lowest"
                                value={summary?.lowest}
                                unit="mg/dl"
                                icon={TrendingDown}
                                color="bg-blue-100 text-blue-600"
                            />

                            <StatCard
                                title="Readings"
                                value={summary?.count}
                                unit="/ 4"
                                icon={ClipboardList}
                                color="bg-emerald-100 text-emerald-600"
                            />

                        </div>

                        {/* Readings table */}

                        <Card className="border-0 shadow-sm">

                            <CardHeader>
                                <CardTitle>Daily Readings</CardTitle>
                            </CardHeader>

                            <CardContent>

                                {readings.length === 0 && (
                                    <p className="mb-5 text-sm text-muted-foreground">
                                        No readings yet for this date.
                                    </p>
                                )}

                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Time slot</TableHead>
                                            <TableHead>Glucose</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        {slots.map((slot) => {
                                            const reading = readings.find(
                                                (item) => item.slot === slot.value
                                            );

                                            return (
                                                <TableRow key={slot.value}>

                                                    <TableCell className="font-medium py-5">
                                                        {slot.label}
                                                    </TableCell>

                                                    <TableCell>
                                                        {reading
                                                            ? `${reading.value} mg/dl`
                                                            : "--"}
                                                    </TableCell>

                                                    <TableCell>
                                                        {reading ? (
                                                            <Badge className="bg-emerald-100 text-emerald-700">
                                                                Recorded
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="secondary">
                                                                Pending
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex justify-end gap-2">

                                                            {reading ? (
                                                                <>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        aria-label={`Edit ${slot.label}`}
                                                                        onClick={() => openEditForm(reading)}
                                                                    >
                                                                        <Pencil className="size-4 text-violet-600" />
                                                                    </Button>

                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        aria-label={`Delete ${slot.label}`}
                                                                        onClick={() => setDeletingReading(reading)}
                                                                    >
                                                                        <Trash2 className="size-4 text-red-500" />
                                                                    </Button>
                                                                </>
                                                            ) : (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => openAddForm(slot.value)}
                                                                >
                                                                    <Plus size={14} />
                                                                    Add
                                                                </Button>
                                                            )}

                                                        </div>
                                                    </TableCell>

                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>

                            </CardContent>
                        </Card>
                    </>
                )}
            </main>
            {showForm && (
                <ReadingForm
                    reading={editingReading}
                    selectedDate={date}
                    initialSlot={initialSlot}
                    onClose={closeForm}
                    onSuccess={refreshDashboard}
                />
            )}

            {deletingReading && (
                <DeleteReading
                    reading={deletingReading}
                    onClose={() => setDeletingReading(null)}
                    onSuccess={refreshDashboard}
                />
            )}
        </div>
    );
}

export default Dashboard;