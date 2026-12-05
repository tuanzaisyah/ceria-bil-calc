"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { calculateBill } from "./calculation";

const fields = [
  { name: "totalUsage", label: "Jumlah Penggunaan (kWh)", example: "429" },
  {
    name: "currentReading",
    label: "Bacaan Submeter Studio Terkini",
    example: "21411.90",
  },
  {
    name: "previousReading",
    label: "Bacaan Submeter Studio Bulan Lepas",
    example: "21215.70",
  },
];

export default function Home() {
  const [result, setResult] = useState<ReturnType<typeof calculateBill>>();
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const [totalUsage, currentReading, previousReading] = fields.map((field) =>
      Number(data.get(field.name)),
    );

    try {
      setResult(calculateBill(totalUsage, currentReading, previousReading));
      setError("");
    } catch (err) {
      setResult(undefined);
      setError((err as Error).message);
    }
  };

  return (
    <main className="min-h-screen flex flex-col justify-center px-4 py-10">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <Card className="mx-auto w-full max-w-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              Kira Bil Elektrik Ceria
            </CardTitle>
            <CardDescription>
              Masukkan bacaan untuk bahagikan bil
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <FieldGroup>
                {fields.map((field) => (
                  <Field key={field.name}>
                    <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder={`Contoh: ${field.example}`}
                      required
                    />
                  </Field>
                ))}
                <Button type="submit" size="lg">
                  Kira
                </Button>
              </FieldGroup>
            </form>
            {error && (
              <p className="mt-4 text-center text-sm text-destructive">
                {error}
              </p>
            )}
          </CardContent>
        </Card>

        {result && (
          <div className="grid gap-4 sm:grid-cols-3">
            {result.summary.map((item) => (
              <Card key={item.label} className="text-center">
                <CardHeader>
                  <CardDescription>{item.label}</CardDescription>
                  <CardTitle className="text-3xl font-bold tabular-nums">
                    RM {item.amount}
                  </CardTitle>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}

        {result?.tables.map((table) => (
          <Card key={table.title}>
            <CardHeader>
              <CardTitle>{table.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    {table.head.map((heading, i) => (
                      <TableHead
                        key={heading}
                        className={i ? "text-right" : ""}
                      >
                        {heading}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {table.rows.map((row) => (
                    <TableRow
                      key={row[0]}
                      className="last:bg-muted last:font-semibold"
                    >
                      {row.map((cell, i) => (
                        <TableCell
                          key={i}
                          className={
                            i ? "text-right tabular-nums" : "whitespace-normal"
                          }
                        >
                          {cell}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
