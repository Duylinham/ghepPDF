
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { type AppFile } from './types';

// --- SVG Icon Components (defined outside main component for performance) ---

const PdfIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}>
    <path d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a.375.375 0 01-.375-.375V6.75A3.75 3.75 0 0010.5 3h-4.875z" />
    <path d="M12.971 1.816A5.23 5.23 0 0114.25 1.5a.75.75 0 01.75.75v3.75c0 .414.336.75.75.75h3.75a.75.75 0 01.75.75 5.23 5.23 0 01-.316 1.279l-5.462 5.462a.75.75 0 01-1.06 0l-5.462-5.462A5.23 5.23 0 016 8.25a.75.75 0 01.75-.75h3.75a.75.75 0 01.75.75v3.75a.75.75 0 01.75.75l2.67-2.67z" />
  </svg>
);

const DragHandleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
  </svg>
);

const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.067-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

const SpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg aria-hidden="true" className={className || "w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"} viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
    </svg>
);


// --- Main Application Component ---

const App: React.FC = () => {
  const [files, setFiles] = useState<AppFile[]>([]);
  const [outputFilename, setOutputFilename] = useState<string>('merged.pdf');
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pdftkCommand, setPdftkCommand] = useState<string>('');

  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fileNames = files.map(f => `"${f.file.name}"`).join(' ');
    const outputName = outputFilename.trim() ? `"${outputFilename.trim()}"` : 'merged.pdf';
    if (files.length > 0) {
      setPdftkCommand(`pdftk ${fileNames} cat output ${outputName}`);
    } else {
      setPdftkCommand('');
    }
  }, [files, outputFilename]);

  const handleFileChange = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    setError(null);
    const newFiles: AppFile[] = Array.from(selectedFiles)
      .filter(file => {
        if (file.type !== 'application/pdf') {
          setError(`File "${file.name}" is not a PDF and has been ignored.`);
          return false;
        }
        return true;
      })
      .map(file => ({
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        file,
      }));

    setFiles(prevFiles => [...prevFiles, ...newFiles]);
  };

  const handleDragSort = () => {
    if (dragItem.current === null || dragOverItem.current === null) return;

    const filesCopy = [...files];
    const draggedItemContent = filesCopy.splice(dragItem.current, 1)[0];
    filesCopy.splice(dragOverItem.current, 0, draggedItemContent);
    
    dragItem.current = null;
    dragOverItem.current = null;
    
    setFiles(filesCopy);
  };
  
  const handleRemoveFile = (idToRemove: string) => {
    setFiles(files.filter(f => f.id !== idToRemove));
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    handleFileChange(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  };

  const mergePdfs = useCallback(async () => {
    if (files.length < 2 || !outputFilename.trim()) {
      setError("Please select at least two PDF files and provide an output filename.");
      return;
    }

    setIsMerging(true);
    setError(null);
    
    try {
      const { PDFDocument } = window.PDFLib;
      const mergedPdf = await PDFDocument.create();

      for (const appFile of files) {
        const fileBytes = await appFile.file.arrayBuffer();
        // Set ignoreEncryption to true to handle some protected files
        const pdf = await PDFDocument.load(fileBytes, { ignoreEncryption: true });
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = outputFilename.endsWith('.pdf') ? outputFilename : `${outputFilename}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      // Reset after successful merge
      // setFiles([]);

    } catch (e: any) {
      console.error(e);
      setError(`An error occurred during merging: ${e.message || 'Unknown error'}`);
    } finally {
      setIsMerging(false);
    }
  }, [files, outputFilename]);

  return (
    <div className="min-h-screen bg-secondary-900 text-secondary-200 font-sans flex items-center justify-center p-4">
      <div className="w-full max-w-3xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white tracking-tight">PDF Merger</h1>
          <p className="text-secondary-400 mt-2">Combine multiple PDFs into one, right in your browser.</p>
        </header>
        
        <main className="bg-secondary-800 rounded-xl shadow-2xl p-6 md:p-8 space-y-8">
          {/* File Dropzone */}
          <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors duration-300 ${dragOver ? 'border-primary-500 bg-secondary-700' : 'border-secondary-600 hover:border-primary-600'}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              multiple 
              accept="application/pdf"
              ref={fileInputRef}
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files)}
            />
            <p className="text-secondary-400">Drag & drop PDF files here, or click to select.</p>
          </div>
          
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-white">Files to Merge (Drag to Reorder)</h2>
              <ul className="bg-secondary-900/50 rounded-lg overflow-hidden">
                {files.map((appFile, index) => (
                  <li 
                    key={appFile.id}
                    className={`flex items-center p-3 transition-colors duration-200 ${draggedItemId === appFile.id ? 'bg-primary-500/20' : ''} ${index > 0 ? 'border-t border-secondary-700' : ''}`}
                    draggable
                    onDragStart={() => {
                      dragItem.current = index;
                      setDraggedItemId(appFile.id)
                    }}
                    onDragEnter={() => dragOverItem.current = index}
                    onDragEnd={() => {
                      handleDragSort();
                      setDraggedItemId(null);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    <div className="flex items-center space-x-3 flex-grow">
                      <div className="cursor-move text-secondary-500 hover:text-white">
                        <DragHandleIcon className="w-5 h-5" />
                      </div>
                      <PdfIcon className="w-6 h-6 text-primary-400 flex-shrink-0" />
                      <span className="text-secondary-200 truncate" title={appFile.file.name}>
                        {appFile.file.name}
                      </span>
                    </div>
                    <button onClick={() => handleRemoveFile(appFile.id)} className="ml-4 text-secondary-500 hover:text-red-500 transition-colors duration-200 p-1 rounded-full">
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Configuration & Action */}
          {files.length > 0 && (
            <div className="grid md:grid-cols-2 gap-6 items-end">
              <div>
                <label htmlFor="outputFilename" className="block text-sm font-medium text-secondary-300 mb-2">Output Filename</label>
                <input
                  type="text"
                  id="outputFilename"
                  value={outputFilename}
                  onChange={(e) => setOutputFilename(e.target.value)}
                  className="w-full bg-secondary-700 border border-secondary-600 text-white rounded-md px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                  placeholder="e.g., merged_document.pdf"
                />
              </div>
              <button
                onClick={mergePdfs}
                disabled={isMerging || files.length < 2 || !outputFilename.trim()}
                className="w-full flex items-center justify-center bg-primary-600 text-white font-bold py-2.5 px-4 rounded-md hover:bg-primary-700 disabled:bg-secondary-600 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-secondary-800 focus:ring-primary-500"
              >
                {isMerging ? (
                  <>
                    <SpinnerIcon className="w-5 h-5 mr-3" />
                    Merging...
                  </>
                ) : (
                  'Merge PDFs'
                )}
              </button>
            </div>
          )}
          
          {/* PDFtk Command */}
          {pdftkCommand && (
            <div>
               <h3 className="text-sm font-semibold text-secondary-400 mb-2">Equivalent `pdftk` command:</h3>
               <pre className="bg-secondary-900/70 p-4 rounded-md text-sm text-green-300 font-mono overflow-x-auto whitespace-pre-wrap break-all">
                <code>{pdftkCommand}</code>
               </pre>
            </div>
          )}
        </main>
        
        <footer className="text-center mt-8 text-sm text-secondary-500">
          <p>Powered by React, Tailwind CSS, and pdf-lib.js.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
