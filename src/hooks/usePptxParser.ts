// React hook to parse a PPTX file into a Presentation data model

import { useState, useEffect } from 'react';
import type { Presentation } from '../types/presentation';
import { parsePptx } from '../parser';

interface UsePptxParserResult {
  presentation: Presentation | null;
  loading: boolean;
  error: Error | null;
  progress: string;
}

export function usePptxParser(
  file: File | ArrayBuffer | null
): UsePptxParserResult {
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [progress, setProgress] = useState('');

  useEffect(() => {
    if (!file) {
      setPresentation(null);
      setLoading(false);
      setError(null);
      setProgress('');
      return;
    }

    let cancelled = false;

    async function parse() {
      setLoading(true);
      setError(null);
      setProgress('Extracting archive...');

      try {
        setProgress('Parsing presentation...');
        const result = await parsePptx(file!);

        if (!cancelled) {
          setPresentation(result);
          setProgress('Done');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error(String(err)));
          setProgress('');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    parse();

    return () => {
      cancelled = true;
    };
  }, [file]);

  return { presentation, loading, error, progress };
}
