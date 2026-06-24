import React, { useState, useEffect } from 'react';
import { 
  Code2, 
  Eye, 
  MousePointerClick, 
  RotateCw, 
  Smartphone, 
  Tablet, 
  Monitor,
  Sparkles,
  HelpCircle,
  Copy,
  Check,
  Split,
  Layers,
  Flame,
  Info,
  ChevronRight,
  Terminal,
  Settings,
  FlameKindling,
  AppWindow,
  Image,
  X,
  Undo2
} from 'lucide-react';
import { TEMPLATES } from './templates';
import { CodeEditor } from './components/CodeEditor';

// Prepares the iframe document with injected tags, styles, and custom Inspector event triggers
const compileIframeSrcDoc = (rawCode: string, inspectMode: boolean, scrollX = 0, scrollY = 0) => {
  if (!rawCode) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
          body {
            margin: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background-color: #f1f5f9;
            color: #94a3b8;
            font-family: 'Inter', system-ui, sans-serif;
            font-size: 14px;
            text-align: center;
            padding: 1rem;
          }
        </style>
      </head>
      <body>
        <div><i>아직 작성된 코드가 없습니다. 왼쪽 에디터에서 작성을 시작하거나 프리셋을 불러와보세요.</i></div>
      </body>
      </html>
    `;
  }

  // We parse and inject unique data-inspect-idx markers to every open HTML tag in the raw string.
  // This character-level mapping ensures we can find the exact line in the editor instantly.
  let parsedHtml = '';
  let i = 0;
  const len = rawCode.length;
  let inStyleOrScript = false;
  let styleOrScriptTagName = '';

  while (i < len) {
    if (!inStyleOrScript && rawCode[i] === '<' && i + 1 < len) {
      const nextChar = rawCode[i + 1];
      if (nextChar === '/' || nextChar === '!' || nextChar === '?') {
        parsedHtml += rawCode[i];
        i++;
        continue;
      }

      const tagStartIndex = i;
      let tagName = '';
      let j = i + 1;
      while (j < len && /[a-zA-Z0-9-]/.test(rawCode[j])) {
        tagName += rawCode[j];
        j++;
      }

      const lowerTagName = tagName.toLowerCase();
      if (lowerTagName === 'style' || lowerTagName === 'script') {
        inStyleOrScript = true;
        styleOrScriptTagName = lowerTagName;
      }

      if (tagName.length > 0) {
        const injection = ` data-inspect-idx="${tagStartIndex}" `;
        parsedHtml += rawCode.substring(i, j) + injection;
        i = j;
      } else {
        parsedHtml += rawCode[i];
        i++;
      }
    } else if (inStyleOrScript && rawCode[i] === '<' && i + 1 < len && rawCode[i + 1] === '/') {
      let j = i + 2;
      let closingTagName = '';
      while (j < len && /[a-zA-Z0-9-]/.test(rawCode[j])) {
        closingTagName += rawCode[j];
        j++;
      }
      if (closingTagName.toLowerCase() === styleOrScriptTagName) {
        inStyleOrScript = false;
        styleOrScriptTagName = '';
      }
      parsedHtml += rawCode[i];
      i++;
    } else {
      parsedHtml += rawCode[i];
      i++;
    }
  }

  const inspectorStyles = `
    <style>
      /* Dynamic interactive inspector overlays (rendered ONLY in inspect mode) */
      body.inspect-mode-active *[data-inspect-idx] {
        transition: border-color 0.15s ease, background-color 0.15s ease, outline-offset 0.15s ease;
      }
      
      body.inspect-mode-active *[data-inspect-idx]:hover {
        outline: 2px dashed #3B82F6 !important;
        outline-offset: -2px !important;
        background-color: rgba(59, 130, 246, 0.1) !important;
        cursor: crosshair !important;
      }
    </style>
  `;

  const inspectorScript = `
    <!-- Live Click Listener -->
    <script>
      (function() {
        document.body.className += " ${inspectMode ? 'inspect-mode-active' : ''}";
        document.addEventListener('click', function(e) {
          // If inspector is active, intercept clicks, suppress navigation/actions, and notify parent
          if (document.body.classList.contains('inspect-mode-active')) {
            e.preventDefault();
            e.stopPropagation();
            
            let target = e.target;
            while (target && target !== document.body) {
              if (target.hasAttribute('data-inspect-idx')) {
                const idx = target.getAttribute('data-inspect-idx');
                window.parent.postMessage({
                  type: 'INSPECT_ELEMENT_CLICK',
                  charIndex: parseInt(idx, 10),
                  tagName: target.tagName.toLowerCase(),
                  className: target.className || ''
                }, '*');
                break;
              }
              target = target.parentElement;
            }
          }
        }, true);

        // Record Scroll Position inside previewer
        var reportScroll = function() {
          window.parent.postMessage({
            type: 'IFRAME_SCROLL',
            scrollX: window.scrollX || window.pageXOffset || 0,
            scrollY: window.scrollY || window.pageYOffset || 0
          }, '*');
        };
        window.addEventListener('scroll', reportScroll, { passive: true });

        // Restore Scroll Position across reloads
        var restoreScroll = function() {
          window.scrollTo(${scrollX}, ${scrollY});
        };
        if (document.readyState === 'complete') {
          restoreScroll();
        } else {
          window.addEventListener('load', restoreScroll);
          window.addEventListener('DOMContentLoaded', restoreScroll);
        }
        // Safety delays to combat dynamic rendering of CSS, images, structure
        setTimeout(restoreScroll, 10);
        setTimeout(restoreScroll, 50);
        setTimeout(restoreScroll, 150);
        setTimeout(restoreScroll, 300);
      })();
    </script>
  `;

  const baseStyles = `
    <style>
      /* Baseline html, body defaults if not fully declared */
      html, body {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
      }
    </style>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght=400;500;600;700&family=JetBrains+Mono:wght=400;500&display=swap" rel="stylesheet">
  `;

  const lowerCode = parsedHtml.toLowerCase();
  if (lowerCode.includes('<html') || lowerCode.includes('<body')) {
    return parsedHtml + inspectorStyles + inspectorScript;
  } else {
    return `
      <!DOCTYPE html>
      <html lang="ko">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        ${baseStyles}
        ${inspectorStyles}
      </head>
      <body class="${inspectMode ? 'inspect-mode-active' : ''}">
        ${parsedHtml}
        ${inspectorScript}
      </body>
      </html>
    `;
  }
};

// Simple utility to find line number from character index
function findLineNumberFromCharIndex(text: string, charIndex: number): number {
  if (charIndex < 0 || charIndex >= text.length) return 1;
  const substring = text.substring(0, charIndex);
  return substring.split('\n').length;
}

// Robust HTML nested element walker to locate the exact closing tag index safely
function findMatchingClosingTagIndex(html: string, charIndex: number, tagName: string): { closingTagIndex: number, closingTagLength: number, openingTagEndIndex: number } | null {
  const openingTagEndIndex = html.indexOf('>', charIndex);
  if (openingTagEndIndex === -1) return null;

  const isSelfClosing = /^(img|br|input|hr|meta|link)$/i.test(tagName);
  if (isSelfClosing) {
    return { closingTagIndex: openingTagEndIndex, closingTagLength: 1, openingTagEndIndex };
  }

  let depth = 1;
  let currentIndex = openingTagEndIndex + 1;
  const tagLower = tagName.toLowerCase();
  const openTagIndicator = `<${tagLower}`;
  const closeTagIndicator = `</${tagLower}`;

  while (currentIndex < html.length && depth > 0) {
    const nextBracket = html.indexOf('<', currentIndex);
    if (nextBracket === -1) break;

    if (html.substring(nextBracket, nextBracket + closeTagIndicator.length).toLowerCase() === closeTagIndicator) {
      const closingBracket = html.indexOf('>', nextBracket);
      if (closingBracket === -1) break;
      depth--;
      if (depth === 0) {
        return {
          closingTagIndex: nextBracket,
          closingTagLength: (closingBracket - nextBracket) + 1,
          openingTagEndIndex
        };
      }
      currentIndex = closingBracket + 1;
    } 
    else if (html.substring(nextBracket, nextBracket + openTagIndicator.length + 1).toLowerCase().match(new RegExp(`^<${tagLower}[\\s/>]`))) {
      const closingBracket = html.indexOf('>', nextBracket);
      if (closingBracket === -1) break;
      const isNestedSelfClosing = html.substring(nextBracket, closingBracket + 1).endsWith('/>');
      if (!isNestedSelfClosing) {
        depth++;
      }
      currentIndex = closingBracket + 1;
    } else {
      currentIndex = nextBracket + 1;
    }
  }

  const nextClose = html.substring(openingTagEndIndex).search(new RegExp(`</${tagName}\\s*>`, 'i'));
  if (nextClose !== -1) {
    const exactCloseIndex = openingTagEndIndex + nextClose;
    const endBracket = html.indexOf('>', exactCloseIndex);
    return {
      closingTagIndex: exactCloseIndex,
      closingTagLength: (endBracket - exactCloseIndex) + 1,
      openingTagEndIndex
    };
  }

  return null;
}

export default function App() {
  // State initialization starts fully empty as requested
  const [code, setCode] = useState('');
  const [compiledCode, setCompiledCode] = useState('');
  const [customCodeBackup, setCustomCodeBackup] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  
  // Track continuous visual preview scroll state across re-renders
  const iframeScrollRef = React.useRef({ x: 0, y: 0 });

  // Custom interactive settings
  const [inspectMode, setInspectMode] = useState(false);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [autoUpdate, setAutoUpdate] = useState(true);

  // Highlights mapping states
  const [highlightedLine, setHighlightedLine] = useState<number | null>(null);
  const [highlightTrigger, setHighlightTrigger] = useState(0);
  const [selectionDetails, setSelectionDetails] = useState<{
    tagName: string;
    className: string;
    lineNum: number;
    charIndex: number;
  } | null>(null);

  const [imageUrlInput, setImageUrlInput] = useState('');

  // States to persist image positioning and action logs
  const [insertOption, setInsertOption] = useState<'after' | 'before' | 'inside-end' | 'inside-start'>('after');
  const [imageUndoStack, setImageUndoStack] = useState<string[]>([]);

  const handleUndoLastImageAction = () => {
    if (imageUndoStack.length === 0) return;
    const prevCode = imageUndoStack[imageUndoStack.length - 1];
    setImageUndoStack(prev => prev.slice(0, -1));
    setCode(prevCode);
    setCustomCodeBackup(prevCode);
    
    // Synchronize viewer instantly 
    const doc = compileIframeSrcDoc(prevCode, inspectMode, iframeScrollRef.current.x, iframeScrollRef.current.y);
    setSrcDoc(doc);
    setCompiledCode(prevCode);
  };

  // Compile source doc for iframe
  const [srcDoc, setSrcDoc] = useState('');
  const [copied, setCopied] = useState(false);

  // Handle live compiling on change
  useEffect(() => {
    if (!autoUpdate) return;

    const timer = setTimeout(() => {
      const doc = compileIframeSrcDoc(code, inspectMode, iframeScrollRef.current.x, iframeScrollRef.current.y);
      setSrcDoc(doc);
      setCompiledCode(code); // Store exactly what's currently rendered in preview
    }, 250); // Fluid debounce prevents full reload jitter

    return () => clearTimeout(timer);
  }, [code, autoUpdate, inspectMode]);

  // Handle immediate manual sync
  const triggerManualCompile = () => {
    const doc = compileIframeSrcDoc(code, inspectMode, iframeScrollRef.current.x, iframeScrollRef.current.y);
    setSrcDoc(doc);
    setCompiledCode(code);
  };

  // Re-sync on initial mount
  useEffect(() => {
    triggerManualCompile();
  }, []);

  // Update layout when template is swapped
  const handleTemplateSelect = (templateId: string) => {
    const selected = TEMPLATES.find(t => t.id === templateId);
    if (selected) {
      // Clear old scroll tracking to show the brand new template from the top
      iframeScrollRef.current = { x: 0, y: 0 };

      // Backup current custom code if they haven't chosen a template before switching, 
      // or if they are switching away from custom edits
      if (selectedTemplateId === null && code) {
        setCustomCodeBackup(code);
      }
      setSelectedTemplateId(templateId);
      setCode(selected.code);
      setHighlightedLine(null);
      setSelectionDetails(null);
      
      // Auto compile the new template instantly
      const doc = compileIframeSrcDoc(selected.code, inspectMode, 0, 0);
      setSrcDoc(doc);
      setCompiledCode(selected.code);
    }
  };

  // Restore their original pasted or typed code
  const handleRestoreCustomCode = () => {
    // Reset scroll positions before loading the custom workspace backup code
    iframeScrollRef.current = { x: 0, y: 0 };

    setSelectedTemplateId(null);
    setCode(customCodeBackup);
    setHighlightedLine(null);
    setSelectionDetails(null);
    
    // Auto compile the restored version instantly
    const doc = compileIframeSrcDoc(customCodeBackup, inspectMode, 0, 0);
    setSrcDoc(doc);
    setCompiledCode(customCodeBackup);
  };

  // Handle input key edits inside editor
  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    setCustomCodeBackup(newCode); // Backup custom typing continuously
    setSelectedTemplateId(null); // Active template resets back to custom workspace
  };

  // Listen to message events from the iframe inspector
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data) return;

      if (event.data.type === 'INSPECT_ELEMENT_CLICK') {
        const { charIndex, tagName, className } = event.data;
        // Always map against compiledCode (the actual code rendered in the iframe) 
        // to prevent keypress drift while the user is editing code!
        const codeToMap = compiledCode || code;
        const lineNum = findLineNumberFromCharIndex(codeToMap, charIndex);

        setHighlightedLine(lineNum);
        setHighlightTrigger(prev => prev + 1);

        setSelectionDetails({
          tagName,
          className: typeof className === 'string' ? className : '',
          lineNum,
          charIndex
        });
      } else if (event.data.type === 'IFRAME_SCROLL') {
        const { scrollX, scrollY } = event.data;
        iframeScrollRef.current = { x: scrollX || 0, y: scrollY || 0 };
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [compiledCode, code]);

  // Modifies image source in place, or inserts beautiful responsive image dynamically
  const handleUpdateImage = (newUrl: string, positionOverride?: 'after' | 'before' | 'inside-end' | 'inside-start') => {
    if (!selectionDetails) return;
    const { charIndex, tagName } = selectionDetails;
    const currentCode = code;

    if (charIndex < 0 || charIndex >= currentCode.length) return;

    // Save previous snapshot to Undo history
    setImageUndoStack(prev => [...prev, currentCode]);

    if (tagName === 'img') {
      const endOfTagIndex = currentCode.indexOf('>', charIndex);
      if (endOfTagIndex === -1) return;

      const fullTag = currentCode.substring(charIndex, endOfTagIndex + 1);
      const srcRegex = /(\bsrc\s*=\s*)(["'])([^"']*?)(["'])/i;
      let updatedTag = fullTag;
      
      if (srcRegex.test(fullTag)) {
        updatedTag = fullTag.replace(srcRegex, `$1$2${newUrl}$4`);
      } else {
        const imgMatch = /<img/i.exec(fullTag);
        if (imgMatch) {
          const insertPos = imgMatch.index + imgMatch[0].length;
          updatedTag = fullTag.substring(0, insertPos) + ` src="${newUrl}"` + fullTag.substring(insertPos);
        }
      }

      const newCode = currentCode.substring(0, charIndex) + updatedTag + currentCode.substring(endOfTagIndex + 1);
      handleCodeChange(newCode);
    } else {
      const pos = positionOverride || insertOption;
      const tagInfo = findMatchingClosingTagIndex(currentCode, charIndex, tagName);
      
      const imageSnippet = `\n  <img src="${newUrl}" alt="사용자 추가 이미지" style="max-width: 100%; height: auto; border-radius: 8px; display: block; margin: 12px auto;" />`;
      
      let newCode = currentCode;
      
      if (tagInfo) {
        const { closingTagIndex, closingTagLength, openingTagEndIndex } = tagInfo;
        
        switch (pos) {
          case 'before':
            // Element Forward (Above)
            newCode = currentCode.substring(0, charIndex) + imageSnippet + currentCode.substring(charIndex);
            break;
            
          case 'inside-start':
            // At the start of element content
            newCode = currentCode.substring(0, openingTagEndIndex + 1) + imageSnippet + currentCode.substring(openingTagEndIndex + 1);
            break;
            
          case 'inside-end':
            // At the end of element content
            newCode = currentCode.substring(0, closingTagIndex) + imageSnippet + currentCode.substring(closingTagIndex);
            break;
            
          case 'after':
          default:
            // Right after current element (Below/Behind)
            const insertIdx = closingTagIndex + closingTagLength;
            newCode = currentCode.substring(0, insertIdx) + imageSnippet + currentCode.substring(insertIdx);
            break;
        }
      } else {
        const endOfOpeningTagIndex = currentCode.indexOf('>', charIndex);
        if (endOfOpeningTagIndex !== -1) {
          newCode = currentCode.substring(0, endOfOpeningTagIndex + 1) + imageSnippet + currentCode.substring(endOfOpeningTagIndex + 1);
        }
      }
      handleCodeChange(newCode);
    }
  };

  // Clean elements info label if inspector is toggled off
  useEffect(() => {
    if (!inspectMode) {
      setSelectionDetails(null);
      setHighlightedLine(null);
    }
  }, [inspectMode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Calculate viewport layout dimension classes
  const getViewportWidthClass = () => {
    switch (viewport) {
      case 'tablet': return 'max-w-[768px]';
      case 'mobile': return 'max-w-[375px]';
      default: return 'max-w-full';
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0F1117] text-gray-300 overflow-hidden font-sans">
      
      {/* 🚀 Top Navigation / Header (Styled strictly via Immersive UI) */}
      <header className="h-14 flex items-center justify-between px-6 bg-[#161922] border-b border-white/5 shrink-0 z-10">
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 rounded bg-gradient-to-tr from-blue-600 to-indigo-400 flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-xs font-mono">LS</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-white tracking-tight flex items-center gap-1.5 leading-none">
              LiveText Sandbox
            </span>
            <span className="text-[9px] text-gray-500 uppercase tracking-widest font-mono font-medium mt-0.5">
              Workspace / Main_Project
            </span>
          </div>
        </div>

        {/* 📚 Quick Template Preset Selector */}
        <div className="hidden md:flex items-center gap-1.5 bg-[#0B0D11] p-1 rounded-lg border border-white/5">
          <span className="text-[11px] text-gray-500 px-2 font-mono flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-blue-400" />
            예제 프리셋:
          </span>
          <div className="flex gap-1" id="preset-selector">
            {customCodeBackup && (
              <button
                onClick={handleRestoreCustomCode}
                className={`text-[11px] px-2.5 py-1 rounded transition-all duration-200 cursor-pointer font-bold flex items-center gap-1 border ${
                  selectedTemplateId === null
                    ? 'bg-amber-600 text-white border-amber-500 shadow-md shadow-amber-950/45'
                    : 'bg-amber-600/10 text-amber-300 border-amber-500/10 hover:text-white hover:bg-amber-600/25'
                }`}
                title="내가 입력하거나 수정한 원래 나의 코드로 즉시 되돌립니다."
              >
                <RotateCw className="w-3 h-3 text-amber-400" />
                내 작업 코드 (되돌리기)
              </button>
            )}

            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => handleTemplateSelect(tpl.id)}
                className={`text-[11px] px-2.5 py-1 rounded transition-all duration-200 cursor-pointer font-medium ${
                  selectedTemplateId === tpl.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-950/45'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tpl.name}
              </button>
            ))}
          </div>
        </div>

        {/* Sync Status Badge and Action triggers */}
        <div className="flex items-center space-x-4">
          <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 flex items-center space-x-2">
            <div className={`w-1.5 h-1.5 rounded-full ${autoUpdate ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`}></div>
            <span className="text-[10px] text-gray-300 font-medium font-mono">
              {autoUpdate ? 'AUTO-SYNC ACTIVE' : 'MANUAL MODE'}
            </span>
          </div>
          
          <button 
            onClick={handleCopy}
            className="inline-flex px-3.5 py-1.5 bg-[#202533] hover:bg-[#2b3245] text-white text-xs font-semibold rounded border border-white/5 transition duration-150 cursor-pointer shadow-sm active:scale-95"
          >
            {copied ? (
              <span className="flex items-center gap-1 text-green-400">
                <Check className="w-3.5 h-3.5" />
                복사 완료
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Copy className="w-3.5 h-3.5" />
                전체 코드 복사
              </span>
            )}
          </button>
        </div>
      </header>

      {/* 🔮 Workspace Area: Sidebar icon column + Editors + Live Preview Screen */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* 🛠️ Dynamic Sidebar */}
        <aside className="w-16 hidden lg:flex flex-col items-center py-5 justify-between bg-[#0B0D11] border-r border-white/5 shrink-0 select-none">
          <div className="flex flex-col items-center space-y-6">
            <div className="p-2.5 bg-blue-600/10 text-blue-400 rounded-xl border border-blue-500/10" title="Live Editor Canvas">
              <Code2 className="w-5 h-5 font-bold" />
            </div>
            
            <button 
              onClick={() => setInspectMode(!inspectMode)}
              className={`p-2.5 rounded-xl transition duration-150 cursor-pointer ${
                inspectMode 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
              title="요소 검사 모드 조절"
            >
              <MousePointerClick className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col items-center space-y-4">
            <div className="p-2 text-gray-600 hover:text-gray-400 transition cursor-pointer">
              <Settings className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-gray-600 font-bold font-mono">LTS</span>
          </div>
        </aside>

        {/* 💻 Center Split Section: Left Code Editor Block / Right Live Visual Panel */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          
          {/* ========================================================
              💻 CODE PANEL
             ======================================================== */}
          <section className="w-full md:w-[45%] flex flex-col bg-[#0F1117] border-r border-white/5 min-h-0">
            
            {/* Header controls inside code pane */}
            <div className="flex items-center justify-between h-11 px-4 bg-[#161922] border-b border-white/5 text-[11px] select-none shrink-0">
              <div className="flex items-center h-full space-x-2">
                <span className="text-blue-400 font-semibold border-b-2 border-blue-400 h-full flex items-center px-1 font-mono">
                  index.html
                </span>
                <span className="text-gray-500 font-mono text-[10px]">
                  (HTML & 内藏 &lt;style&gt; CSS)
                </span>
              </div>
              <div className="text-gray-500 font-mono text-[10px]">
                UTF-8
              </div>
            </div>

            {/* Editor Surfaces View */}
            <div className="flex-1 p-4 overflow-hidden relative min-h-0 flex flex-col">
              <div className="flex-1 min-h-0">
                <CodeEditor
                  value={code}
                  onChange={handleCodeChange}
                  language="html"
                  label="index.html"
                  placeholder="<!-- 여기에 HTML 마크업을 입력하고, 스타일은 <style> 태그 내부에 함께 작성해 주세요. -->"
                  highlightedLine={highlightedLine}
                  highlightTrigger={highlightTrigger}
                  className="h-full"
                />
              </div>
            </div>
          </section>

          {/* ========================================================
              👁️ VISUAL PREVIEW PANEL
             ======================================================== */}
          <section className="flex-1 flex flex-col bg-[#1A1D23] p-5 relative min-h-0">
            
            {/* Header controls inside Visual pane */}
            <div className="flex flex-col sm:flex-row items-center sm:justify-between pb-3 text-xs text-gray-400 gap-2 select-none">
              
              {/* Responsive Size Selectors */}
              <div className="flex items-center space-x-1 bg-[#12141C] p-1 rounded-lg border border-white/5">
                <button
                  onClick={() => setViewport('desktop')}
                  className={`p-1.5 rounded transition duration-150 cursor-pointer ${
                    viewport === 'desktop' ? 'bg-[#2A2E38] text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
                  }`}
                  title="데스크톱 비율"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewport('tablet')}
                  className={`p-1.5 rounded transition duration-150 cursor-pointer ${
                    viewport === 'tablet' ? 'bg-[#2A2E38] text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
                  }`}
                  title="태블릿 비율"
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewport('mobile')}
                  className={`p-1.5 rounded transition duration-150 cursor-pointer ${
                    viewport === 'mobile' ? 'bg-[#2A2E38] text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
                  }`}
                  title="모바일 비율"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Dynamic Action Trigger Buttons */}
              <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                {/* 🎯 Inspector toggle */}
                <button
                  onClick={() => setInspectMode(!inspectMode)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-[11px] font-bold transition-all border cursor-pointer ${
                    inspectMode 
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20 active:scale-95 animate-pulse'
                      : 'bg-[#12141C] text-gray-300 border-white/5 hover:text-white hover:bg-[#161a24]'
                  }`}
                >
                  <MousePointerClick className="w-3.5 h-3.5" />
                  <span>요소 매핑 검사</span>
                  <span className={`w-1.5 h-1.5 rounded-full ${inspectMode ? 'bg-green-400' : 'bg-gray-600'}`}></span>
                </button>

                {/* Compile switches */}
                <span className="w-px h-5 bg-white/5 mx-1 hidden sm:inline-block"></span>
                <label className="items-center gap-1.5 text-[11px] text-gray-500 select-none cursor-pointer hidden xl:flex">
                  <input
                    type="checkbox"
                    checked={autoUpdate}
                    onChange={(e) => setAutoUpdate(e.target.checked)}
                    className="rounded border-white/10 bg-[#0F1117] text-blue-500 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>자동 컴파일</span>
                </label>
              </div>
            </div>

            {/* Immersive Sandbox Simulator Shell */}
            <div className="flex-1 rounded-xl bg-white overflow-hidden shadow-2xl flex flex-col ring-1 ring-black/10 relative min-h-0">
              
              {/* Simulator browser chromed header bar */}
              <div className="h-8 bg-gray-100 border-b border-gray-200 flex items-center px-4 shrink-0 select-none">
                <div className="flex items-center space-x-1.5 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                </div>
                <div className="ml-4 flex-1 max-w-[280px] h-5 bg-white rounded border border-gray-200 text-[10px] text-gray-400 flex items-center px-3.5 font-mono truncate select-all">
                  https://preview.sandbox/index.html
                </div>
                <span className="ml-auto text-[9px] bg-gray-200/60 px-2 py-0.5 rounded text-gray-500 font-bold uppercase font-mono tracking-wide scale-90">
                  {viewport}
                </span>
              </div>

              {/* Dynamic simulated render canvas workspace */}
              <div className="flex-1 flex items-center justify-center p-6 bg-gray-50/90 overflow-auto min-h-0 relative">
                <div className={`w-full h-full duration-300 transition-all ${getViewportWidthClass()} relative rounded-md border border-gray-200 overflow-hidden shadow-sm`}>
                  <iframe
                    id="sandbox-preview-iframe"
                    srcDoc={srcDoc}
                    title="Sandbox Live Viewer"
                    className="w-full h-full bg-white"
                    sandbox="allow-scripts allow-modals"
                  />
                </div>
              </div>

              {/* Float click indicator if InspectMode is fully active */}
              {inspectMode && !selectionDetails && (
                <div className="absolute top-12 left-1/2 -translate-x-1/2 py-2 px-4 rounded-full bg-blue-600 font-bold text-xs shadow-lg text-white font-mono flex items-center gap-2 pointer-events-none animate-bounce z-10 animate-fade-in">
                  <MousePointerClick className="w-3.5 h-3.5 animate-pulse" />
                  <span>요소를 클릭하여 소스코드로 이동</span>
                </div>
              )}

              {/* 📷 Live Image Editor Overlay Block */}
              {inspectMode && selectionDetails && (
                <div className="absolute bottom-4 left-4 right-4 bg-[#11131c]/95 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-2xl z-20 flex flex-col gap-3 text-xs animate-fade-in text-white select-none">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-1.5 bg-blue-500/25 rounded-lg text-blue-400">
                        <Image className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-[12px] flex items-center gap-1.5">
                          <span>선택 요소 수정:</span>
                          <span className="bg-blue-600/30 px-1.5 py-0.5 rounded text-blue-300 font-mono text-[11px]">&lt;{selectionDetails.tagName}&gt;</span>
                          <span className="text-gray-400 font-mono text-[10px] bg-slate-800 px-1.5 py-0.5 rounded">CODE LINE {selectionDetails.lineNum}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {imageUndoStack.length > 0 && (
                        <button
                          onClick={handleUndoLastImageAction}
                          className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-amber-600 hover:bg-amber-500 text-white rounded font-bold cursor-pointer transition active:scale-95"
                          title="방금 변경/추가한 이전 이미지 삽입 상태를 취소하고 되돌립니다."
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          이전 변경 취소 ({imageUndoStack.length})
                        </button>
                      )}

                      <button
                        onClick={() => setSelectionDetails(null)}
                        className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded transition cursor-pointer"
                        title="닫기"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Positioning choice tabs (Shown only for inserting non-img tags) */}
                  {selectionDetails.tagName !== 'img' && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#20243d]/45 p-2 rounded-lg border border-white/5 text-[11px]">
                      <div className="font-bold text-gray-300 flex items-center gap-1 shrink-0">
                        <span>📍 이미지 삽입 기준 위치:</span>
                        <span className="text-blue-400">({insertOption === 'after' ? '요소 아래에 바로 삽입됩니다' : insertOption === 'before' ? '요소 위에 바로 삽입됩니다' : insertOption === 'inside-start' ? '요소 내부 최상단에 삽입됩니다' : '요소 내부 최하단에 삽입됩니다'})</span>
                      </div>
                      <div className="flex items-center flex-wrap gap-1">
                        {[
                          { id: 'after', label: '요소 아래 (뒤)' },
                          { id: 'before', label: '요소 위 (앞)' },
                          { id: 'inside-end', label: '내부 끝 (하단)' },
                          { id: 'inside-start', label: '내부 시작 (상단)' }
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setInsertOption(opt.id as any)}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                              insertOption === opt.id
                                ? 'bg-blue-600 text-white shadow'
                                : 'bg-slate-800 hover:bg-slate-700 text-gray-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] text-gray-400">
                    {selectionDetails.tagName === 'img' 
                      ? '선택하신 <img> 태그의 이미지 주소(src)를 아래 입력창에 넣거나 예쁜 샘플 이미지로 바로 대체해 보세요.' 
                      : '선택하신 요소를 기준으로 원하는 위치에 새로운 <img> 태그를 삽입할 수 있습니다.'}
                  </p>

                  <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                    {/* Live input */}
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={
                          selectionDetails.tagName === 'img' 
                            ? "이미지 주소(HTTP/HTTPS URL)를 붙여넣거나 오른쪽 샘플을 눌러보세요..." 
                            : "새로 삽입할 이미지 주소(HTTP/HTTPS URL)를 입력해 주세요..."
                        }
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-slate-950 rounded-lg border border-white/10 text-white text-[11px] placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono transition"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && imageUrlInput.trim()) {
                            handleUpdateImage(imageUrlInput.trim());
                            setImageUrlInput('');
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          if (!imageUrlInput.trim()) return;
                          handleUpdateImage(imageUrlInput.trim());
                          setImageUrlInput('');
                        }}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-1.5 px-3.5 rounded-lg text-[11px] transition active:scale-95 cursor-pointer shrink-0"
                      >
                        {selectionDetails.tagName === 'img' ? '주소 대체' : '이미지 추가'}
                      </button>
                    </div>

                    {/* Quick Unsplash Preset circles */}
                    <div className="flex items-center gap-1.5 shrink-0 bg-[#1e2235] p-1 rounded-lg border border-white/5">
                      <span className="text-[10px] text-gray-400 font-bold px-1.5">샘플 즉시적용:</span>
                      {[
                        { label: '🌿 자연', url: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&auto=format&fit=crop&q=80' },
                        { label: '🌆 도시', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&auto=format&fit=crop&q=80' },
                        { label: '💻 테크', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80' },
                        { label: '👤 프로필', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80' }
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            handleUpdateImage(preset.url);
                          }}
                          className="px-2.5 py-1 bg-slate-700 hover:bg-blue-600 hover:text-white text-gray-200 text-[10px] font-bold rounded transition cursor-pointer"
                          title="클릭 즉시 선택된 위치에 이 주소 반영"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Floating manual sync button overlay for manual compile users */}
            {!autoUpdate && (
              <div className="absolute bottom-8 right-8 z-20 animate-fade-in shadow-xl">
                <button
                  onClick={triggerManualCompile}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 font-bold text-xs flex items-center gap-2 border border-blue-400 cursor-pointer active:scale-95 transition"
                >
                  <RotateCw className="w-4 h-4" />
                  수동 빌드 렌더링
                </button>
              </div>
            )}
          </section>

        </div>
      </main>

      {/* 📊 Full Professional Status Footer (Styled via Immersive UI) */}
      <footer className="h-8 bg-[#0B0D11] flex items-center justify-between px-6 border-t border-white/5 shrink-0 select-none">
        
        {/* Left indicators */}
        <div className="flex items-center space-x-6">
          <span className="text-[10px] text-blue-400/90 font-bold uppercase tracking-widest font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></span>
            development
          </span>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono font-medium hidden sm:inline">
            character-encoding: utf-8
          </span>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono font-medium hidden md:inline">
            viewport: {viewport}
          </span>
        </div>

        {/* Dynamic click feedback/mapping logs inside Status metrics */}
        {selectionDetails ? (
          <div className="animate-pulse flex items-center space-x-2 text-[10px] bg-blue-600/10 border border-blue-500/15 py-0.5 px-3 rounded-md text-blue-400 font-semibold font-mono">
            <span>MAP SUCCESS:</span>
            <span className="text-white">&lt;{selectionDetails.tagName}&gt;</span>
            <span className="text-gray-500">&gt;</span>
            <span className="text-blue-300">LINE {selectionDetails.lineNum}</span>
          </div>
        ) : (
          <div className="text-[10px] text-gray-600 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-500/50" />
            <span>Click elements in visual canvas to jump directly to code</span>
          </div>
        )}

        {/* Right compilation metrics */}
        <div className="flex items-center space-x-4">
          <span className="text-[10px] text-green-500/80 font-bold uppercase tracking-widest font-mono">
            LIVE BUILD RUNNING
          </span>
        </div>
      </footer>

    </div>
  );
}
