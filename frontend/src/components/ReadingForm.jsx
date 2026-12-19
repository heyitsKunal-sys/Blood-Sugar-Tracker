import { useState } from "react";
import { toast } from "sonner";
import api from "../../services/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

function ReadingForm({ reading, selectedDate, initialSlot, onClose, onSuccess }) {

  const [date, setDate] = useState(selectedDate);
  const [slot, setSlot] = useState(reading?.slot || initialSlot || "");
  const [value, setValue] = useState(reading?.value ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(reading);

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata"
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (value === "") {
      return setError("Please enter a glucose value.");
    }

    const glucose = Number(value);

    if (!Number.isInteger(glucose) || glucose < 40 || glucose > 600) {
      return setError("Enter a whole number between 40 and 600 mg/dl.");
    }

    if (!slot) {
      return setError("Please select a time slot.");
    }

    if (!date || date > today) {
      return setError("Please select a valid date that is not in the future.");
    }

    const data = {
      date,
      slot,
      value: glucose
    };

    try {
      setLoading(true);

      if (isEdit) {
        await api.patch(`/readings/${reading.id}`, data);

        toast.success("Reading updated successfully");
      } else {
        await api.post("/readings", data);

        toast.success("Reading added successfully");
      }

      onSuccess(date);
      onClose();

    } catch (error) {
      setError(
        error.response?.data?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={true}
      onOpenChange={(open) => {
        if (!open && !loading) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Reading" : "Add Reading"}
          </DialogTitle>

          <DialogDescription>
            Enter your blood glucose reading in mg/dl.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>

          <div className="space-y-2">
            <Label htmlFor="reading-date">Date</Label>

            <Input
              id="reading-date"
              type="date"
              max={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reading-slot">Time slot</Label>

            <Select value={slot} onValueChange={setSlot}>
              <SelectTrigger id="reading-slot" className="w-full">
                <SelectValue placeholder="Select time slot" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="morning">
                  Morning (fasting)
                </SelectItem>

                <SelectItem value="breakfast">
                  After breakfast
                </SelectItem>

                <SelectItem value="lunch">
                  After lunch
                </SelectItem>

                <SelectItem value="dinner">
                  After dinner
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="glucose">Glucose value (mg/dl)</Label>

            <Input
              id="glucose"
              type="number"
              placeholder="Enter glucose value"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />

            <p className="text-xs text-muted-foreground">
              Enter a whole number between 40 and 600.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={loading}
              className="bg-violet-600 hover:bg-violet-700"
            >
              {loading
                ? "Saving..."
                : isEdit
                ? "Update Reading"
                : "Save Reading"}
            </Button>
          </DialogFooter>

        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ReadingForm;