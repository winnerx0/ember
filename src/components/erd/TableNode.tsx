import { memo, useState, useCallback } from "react";
import { Handle, Position, NodeProps, useReactFlow } from "@xyflow/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type TableNodeData = {
  id: string;
  name: string;
  color: string;
  projectId: string;
  columns: Array<{
    id: string;
    name: string;
    type: string;
    isPrimary: boolean;
    isUnique: boolean;
    nullable: boolean;
    defaultValue?: string | null;
    order: number;
  }>;
  onSelect?: (id: string) => void;
  onDelete?: (id: string) => void;
};

const TYPE_COLORS: Record<string, string> = {
  uuid: "var(--chart-1)",
  text: "var(--chart-2)",
  varchar: "var(--chart-2)",
  integer: "var(--chart-4)",
  bigint: "var(--chart-4)",
  serial: "var(--chart-4)",
  bigserial: "var(--chart-4)",
  boolean: "var(--chart-5)",
  timestamp: "var(--chart-3)",
  timestamptz: "var(--chart-3)",
  date: "var(--chart-3)",
  jsonb: "var(--primary)",
  json: "var(--primary)",
  numeric: "var(--chart-4)",
  real: "var(--chart-4)",
};

function getTypeColor(type: string) {
  return TYPE_COLORS[type.toLowerCase()] || "var(--muted-foreground)";
}

function shortType(type: string) {
  const map: Record<string, string> = {
    "double precision": "float8",
    "character varying": "varchar",
    timestamptz: "timestamptz",
    timestamp: "timestamp",
  };
  return map[type] || type;
}

export const TableNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as TableNodeData;
  const { color, name, columns = [], onSelect, onDelete } = nodeData;
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={cn(
        "rounded-xl overflow-hidden transition-all duration-200 border min-w-[220px] max-w-[280px] bg-card",
        selected
          ? "shadow-[0_8px_28px_rgba(40,24,18,0.16)] ring-2 ring-primary/50"
          : hovered
            ? "shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
          : "shadow-[0_3px_12px_rgba(40,24,18,0.12)]",
      )}
      style={{
        borderColor: selected
          ? `color-mix(in srgb, ${color} 72%, var(--border))`
          : hovered
            ? `color-mix(in srgb, ${color} 55%, transparent)`
          : "var(--border)",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Table header */}
      <div
        className="flex items-center gap-2 px-3 py-2.5"
        style={{
          background: `linear-gradient(135deg, color-mix(in srgb, ${color} 15%, var(--card)), color-mix(in srgb, ${color} 5%, var(--card)))`,
          borderBottom: `1px solid color-mix(in srgb, ${color} 28%, var(--border))`,
        }}
      >
        <div
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ background: color, boxShadow: `0 0 6px color-mix(in srgb, ${color} 55%, transparent)` }}
        />
        <span
          className="font-mono font-bold text-[13px] flex-1 truncate tracking-tight"
          style={{ color: "var(--foreground)" }}
        >
          {name}
        </span>
      </div>

      {/* Columns */}
      <div>
        {columns.length === 0 ? (
          <div className="px-3 py-3 text-xs italic text-center text-muted-foreground">
            No columns yet
          </div>
        ) : (
          columns.map((col, idx) => {
            // Check if this is a foreign key column (ends with _id)
            const isForeignKey = col.name.endsWith("_id") && !col.isPrimary;

            return (
              <div
                key={col.id}
                className="relative table-node-column group/col font-mono"
              >
                {/* PK / FK / UQ badge */}
                <div className="w-6 shrink-0 flex items-center justify-center">
                  {col.isPrimary ? (
                    <span className="text-primary text-[9px] font-black">
                      PK
                    </span>
                  ) : isForeignKey ? (
                    <span className="text-sky-700 dark:text-sky-300 text-[9px] font-black">
                      FK
                    </span>
                  ) : col.isUnique ? (
                    <span className="text-violet-700 dark:text-violet-300 text-[9px] font-bold">
                      UQ
                    </span>
                  ) : (
                    <span className="text-[9px] text-muted-foreground">—</span>
                  )}
                </div>

                {/* Required/Nullable indicator */}
                <span className="text-[10px] mr-1 text-muted-foreground">
                  {col.nullable ? "○" : "#"}
                </span>

                {/* Column name */}
                <span className="min-w-0 flex-1 text-xs truncate text-card-foreground">
                  {col.name}
                </span>

                {/* Type badge */}
                <span
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded"
                  style={{
                    color: getTypeColor(col.type),
                    background: `${getTypeColor(col.type)}15`,
                  }}
                >
                  {shortType(col.type)}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Single table-level handles for connections */}
      <Handle
        type="target"
        position={Position.Left}
        id={`${nodeData.id}-table-target`}
        style={{
          top: "50%",
          left: -5,
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.15s",
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id={`${nodeData.id}-table-source`}
        style={{
          top: "50%",
          right: -5,
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.15s",
        }}
      />
    </div>
  );
});

TableNode.displayName = "TableNode";
