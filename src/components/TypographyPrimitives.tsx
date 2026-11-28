import React from 'react';
import { middleTruncate, splitAcronymTokens, splitFileNameParts, toCurlyQuotes } from '../utils/typographyUtils';

interface MiddleTruncateProps {
  text: string;
  startChars?: number;
  endChars?: number;
  className?: string;
}

/**
 * Renders long reference codes, SSM registration numbers, or filenames with
 * middle truncation so both the prefix and unique ending remain legible,
 * while keeping the full raw string available via tooltip.
 */
export const MiddleTruncate: React.FC<MiddleTruncateProps> = ({
  text,
  startChars = 10,
  endChars = 6,
  className = ''
}) => {
  const shortened = middleTruncate(text, startChars, endChars);
  return (
    <span
      title={text}
      className={`font-mono tabular-nums whitespace-nowrap inline-block align-baseline ${className}`}
    >
      {shortened}
    </span>
  );
};

interface FileNameDisplayProps {
  fileName: string;
  className?: string;
}

/**
 * Renders a filename inside a flex row where the stem truncates smoothly with
 * ellipsis (.name) while the file extension (.ext) remains permanently visible.
 */
export const FileNameDisplay: React.FC<FileNameDisplayProps> = ({
  fileName,
  className = ''
}) => {
  const { name, ext } = splitFileNameParts(fileName);
  return (
    <span
      title={fileName}
      className={`kbelia-file-row font-mono tabular-nums ${className}`}
    >
      <span className="name">{name}</span>
      {ext && <span className="ext">{ext}</span>}
    </span>
  );
};

interface TabLabelProps {
  text: string;
  alignStart?: boolean;
  className?: string;
}

/**
 * Reserves bold width via inline-grid stacking in grid-area 1 / 1 so
 * switching tabs between regular/semibold and bold never shifts layout.
 */
export const TabLabel: React.FC<TabLabelProps> = ({
  text,
  alignStart = false,
  className = ''
}) => (
  <span
    data-text={text}
    className={`tab kbelia-trim ${alignStart ? 'kbelia-reserved-bold-start' : ''} ${className}`}
  >
    <span>{text}</span>
  </span>
);

interface AcronymTextProps {
  text: string;
  className?: string;
}

/**
 * Formats visible prose with typographic curly quotes and renders recognized
 * official acronyms (SSM, MARA, TEKUN, B2B, F&B, PDF, QR, FPX, etc.) in subtle small caps.
 */
export const AcronymText: React.FC<AcronymTextProps> = ({ text, className = '' }) => {
  const tokens = splitAcronymTokens(text);
  return (
    <span className={className}>
      {tokens.map((tok, idx) =>
        tok.isAcronym ? (
          <span key={idx} className="kbelia-acro">
            {tok.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{tok.text}</React.Fragment>
        )
      )}
    </span>
  );
};

interface CurlyQuoteProps {
  text: string;
  className?: string;
}

export const CurlyQuoteText: React.FC<CurlyQuoteProps> = ({ text, className = '' }) => (
  <span className={className}>{toCurlyQuotes(text)}</span>
);

interface SupProps {
  children: React.ReactNode;
  className?: string;
}

export const Sup: React.FC<SupProps> = ({ children, className = '' }) => (
  <sup className={`kbelia-sup ${className}`}>{children}</sup>
);
