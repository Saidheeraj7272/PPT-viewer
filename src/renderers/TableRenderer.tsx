// Table renderer: positioned tables with cell borders, fills, and text

import React from 'react';
import type { TableElement, TableCell as TableCellType } from '../types/elements';
import type { ColorScheme, FontScheme } from '../types/theme';
import { emuToPx, angleToDeg } from '../utils/unitConverter';
import { resolveColor } from '../utils/colorResolver';
import { getFillStyle } from './BackgroundRenderer';
import { TextRenderer } from './TextRenderer';

interface TableRendererProps {
  element: TableElement;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
}

export const TableRenderer: React.FC<TableRendererProps> = ({
  element,
  colorScheme,
  fontScheme,
}) => {
  const { transform, rows, colWidths } = element;
  const left = emuToPx(transform.x);
  const top = emuToPx(transform.y);
  const width = emuToPx(transform.cx);
  const height = emuToPx(transform.cy);

  const transforms: string[] = [];
  if (transform.rot) transforms.push(`rotate(${angleToDeg(transform.rot)}deg)`);

  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    transform: transforms.length > 0 ? transforms.join(' ') : undefined,
    overflow: 'hidden',
  };

  if (element.fill) {
    Object.assign(containerStyle, getFillStyle(element.fill, colorScheme));
  }

  const tableStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    borderCollapse: 'collapse',
    tableLayout: 'fixed',
  };

  // Calculate total EMU width for percentage-based columns
  const totalEmu = colWidths.reduce((s, w) => s + w, 0) || 1;

  return (
    <div style={containerStyle} data-element-id={element.id}>
      <table style={tableStyle}>
        <colgroup>
          {colWidths.map((w, i) => (
            <col key={i} style={{ width: `${(w / totalEmu) * 100}%` }} />
          ))}
        </colgroup>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} style={{ height: `${emuToPx(row.height)}px` }}>
              {row.cells.map((cell, ci) => {
                if (cell.hMerge || cell.vMerge) return null;
                return (
                  <TableCellRenderer
                    key={ci}
                    cell={cell}
                    colorScheme={colorScheme}
                    fontScheme={fontScheme}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ─── Table Cell ───────────────────────────────────

interface TableCellRendererProps {
  cell: TableCellType;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
}

const TableCellRenderer: React.FC<TableCellRendererProps> = ({
  cell,
  colorScheme,
  fontScheme,
}) => {
  const style: React.CSSProperties = {
    verticalAlign: 'top',
    overflow: 'hidden',
    padding: '4px 6px',
  };

  // Cell fill
  if (cell.fill) {
    Object.assign(style, getFillStyle(cell.fill, colorScheme));
  }

  // Cell borders
  if (cell.borders) {
    const borderSide = (outline: typeof cell.borders.top) => {
      if (!outline || !outline.width) return 'none';
      const w = Math.max(emuToPx(outline.width), 0.5);
      const color = outline.fill?.type === 'solid'
        ? resolveColor(outline.fill.color, colorScheme)
        : '#000';
      return `${w}px solid ${color}`;
    };
    if (cell.borders.top) style.borderTop = borderSide(cell.borders.top);
    if (cell.borders.bottom) style.borderBottom = borderSide(cell.borders.bottom);
    if (cell.borders.left) style.borderLeft = borderSide(cell.borders.left);
    if (cell.borders.right) style.borderRight = borderSide(cell.borders.right);
  }

  return (
    <td
      style={style}
      colSpan={cell.gridSpan || 1}
      rowSpan={cell.rowSpan || 1}
    >
      {cell.textBody && (
        <TextRenderer
          textBody={cell.textBody}
          colorScheme={colorScheme}
          fontScheme={fontScheme}
          defaultFontSize={1400}
        />
      )}
    </td>
  );
};

export default TableRenderer;
