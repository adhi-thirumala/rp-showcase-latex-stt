'use client';

import { useState, useEffect, useRef } from 'react';

interface LaTeXRendererProps {
  latexCode: string;
  className?: string;
}

declare global {
  interface Window {
    MathJax: any;
  }
}

export default function LaTeXRenderer({ latexCode, className = '' }: LaTeXRendererProps) {
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const renderRef = useRef<HTMLDivElement>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!latexCode.trim()) {
      setError(null);
      setErrorDetails(null);
      setIsLoading(false);
      return;
    }

    console.log('🎨 Rendering LaTeX:', latexCode);
    setIsLoading(true);
    setError(null);
    setErrorDetails(null);

    // Load MathJax if not already loaded
    if (!window.MathJax) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
      script.async = true;
      script.onload = () => {
        if (isMountedRef.current) {
          configureMathJax();
          renderMath();
        }
      };
      script.onerror = () => {
        if (isMountedRef.current) {
          setError('Failed to load MathJax');
          setIsLoading(false);
        }
      };
      document.head.appendChild(script);
    } else {
      configureMathJax();
      renderMath();
    }
  }, [latexCode]);

  const configureMathJax = () => {
    if (window.MathJax) {
      window.MathJax = {
        ...window.MathJax,
        tex: {
          inlineMath: [['$', '$'], ['\\(', '\\)']],
          displayMath: [['$$', '$$'], ['\\[', '\\]']],
          processEscapes: true,
          processEnvironments: true,
          packages: {'[+]': ['ams', 'newcommand', 'configmacros']}
        },
        options: {
          skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre'],
          ignoreHtmlClass: 'tex2jax_ignore',
          processHtmlClass: 'tex2jax_process'
        }
      };
    }
  };

  const renderMath = () => {
    if (!renderRef.current || !window.MathJax) return;

    try {
      // Clear previous content
      renderRef.current.innerHTML = '';
      
      // Wrap LaTeX in display math if not already wrapped
      let wrappedLatex = latexCode.trim();
      if (!wrappedLatex.startsWith('$$') && !wrappedLatex.startsWith('\\[')) {
        wrappedLatex = `$$${wrappedLatex}$$`;
      }
      
      renderRef.current.innerHTML = wrappedLatex;
      renderRef.current.className = 'latexOutput tex2jax_process';

      // Typeset the math
      window.MathJax.typesetPromise([renderRef.current]).then(() => {
        if (isMountedRef.current) {
          console.log('✅ LaTeX rendered successfully');
          setIsLoading(false);
        }
      }).catch((err: any) => {
        if (isMountedRef.current) {
          console.error('❌ MathJax rendering error:', err);
          setError('LaTeX rendering failed');
          setErrorDetails(err.message || String(err));
          setIsLoading(false);
        }
      });
    } catch (err) {
      if (isMountedRef.current) {
        console.error('❌ LaTeX rendering error:', err);
        setError('LaTeX rendering failed');
        setErrorDetails(err instanceof Error ? err.message : String(err));
        setIsLoading(false);
      }
    }
  };

  if (!latexCode.trim()) {
    return (
      <div className={`latexRenderer ${className}`}>
        <div className="latexRendererHeader">
          <h3>LaTeX Preview</h3>
        </div>
        <div className="latexRendererContent">
          <div className="latexRendererPlaceholder">
            <p>LaTeX preview will appear here...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`latexRenderer ${className}`}>
      <div className="latexRendererHeader">
        <h3>LaTeX Preview</h3>
        {error && <span className="errorIndicator">⚠️ {error}</span>}
      </div>
      <div className="latexRendererContent">
        {error ? (
          <div className="latexError">
            <div className="errorMessage">{error}</div>
            {errorDetails && (
              <details className="errorDetails">
                <summary>Show error details</summary>
                <pre className="errorStack">{errorDetails}</pre>
              </details>
            )}
          </div>
        ) : (
          <div className="latexOutput">
            {isLoading && (
              <div className="latexRendererLoading">
                <div className="spinner"></div>
                <span>Rendering LaTeX...</span>
              </div>
            )}
            <div ref={renderRef}></div>
          </div>
        )}
      </div>
    </div>
  );
}
