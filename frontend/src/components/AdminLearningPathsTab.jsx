import { useState, useEffect } from 'react';
import { GitBranch, Plus, BookOpen } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';

const AdminLearningPathsTab = ({ learningPaths, onPreviewPath, onDeletePath, booksList, onIngestPath, initialAddMode, onClearAddMode }) => {
  const { addToast } = useToast();
  const [isAddingPath, setIsAddingPath] = useState(false);
  const [editingPathId, setEditingPathId] = useState(null);
  const [pathFormData, setPathFormData] = useState({
    title: '', description: '', difficulty_level: 'beginner', target_interests: '', tags: '', cover_url: ''
  });
  const [sections, setSections] = useState([]);
  const [pathSubmitMessage, setPathSubmitMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialAddMode) {
      setIsAddingPath(true);
      onClearAddMode?.();
    }
  }, [initialAddMode]);

  const addSectionSlot = () => setSections([...sections, { title: '', description: '', books: [] }]);
  const removeSectionSlot = (index) => setSections(sections.filter((_, i) => i !== index));
  const handleSectionTitleChange = (index, title) => { const u = [...sections]; u[index].title = title; setSections(u); };
  const handleSectionDescriptionChange = (index, description) => { const u = [...sections]; u[index].description = description; setSections(u); };
  const addBookToSection = (sectionIndex) => { const u = [...sections]; u[sectionIndex].books = [...u[sectionIndex].books, { book_id: '' }]; setSections(u); };
  const removeBookFromSection = (sectionIndex, bookIndex) => { const u = [...sections]; u[sectionIndex].books = u[sectionIndex].books.filter((_, i) => i !== bookIndex); setSections(u); };
  const handleSectionBookChange = (sectionIndex, bookIndex, book_id) => { const u = [...sections]; u[sectionIndex].books[bookIndex].book_id = book_id; setSections(u); };

  const handleCreatePath = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setPathSubmitMessage(null);
    const cleanedSections = sections.map(s => ({ title: s.title, description: s.description, books: s.books.filter(b => b.book_id) })).filter(s => s.title || s.books.length > 0);
    const targetInterestsArray = pathFormData.target_interests.split(',').map(s => s.trim()).filter(Boolean);
    const tagsArray = pathFormData.tags.split(',').map(s => s.trim()).filter(Boolean);
    try {
      await onIngestPath({
        title: pathFormData.title,
        description: pathFormData.description,
        difficulty_level: pathFormData.difficulty_level,
        target_interests: targetInterestsArray,
        tags: tagsArray,
        cover_url: pathFormData.cover_url || null,
        sections: cleanedSections
      }, editingPathId);
      setPathSubmitMessage({ type: 'success', text: editingPathId ? 'Learning path updated.' : 'Learning path created.' });
      setPathFormData({ title: '', description: '', difficulty_level: 'beginner', target_interests: '', tags: '', cover_url: '' });
      setSections([]);
      setEditingPathId(null);
      setIsAddingPath(false);
    } catch (err) {
      setPathSubmitMessage({ type: 'error', text: err.message || 'Failed to save learning path.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditPathClick = async (pathId) => {
    try {
      const res = await apiFetch(`/api/admin/learning-path/${pathId}`);
      const data = await res.json();
      if (res.ok) {
        const { path, sections, books } = data;
        setPathFormData({
          title: path.title || '', description: path.description || '',
          difficulty_level: path.difficulty_level || 'beginner',
          target_interests: path.target_interests ? path.target_interests.join(', ') : '',
          tags: path.tags ? path.tags.join(', ') : '', cover_url: path.cover_url || ''
        });
        const sectionsUI = (sections || []).map(sec => ({
          title: sec.title || '', description: sec.description || '',
          books: books.filter(b => b.section === sec.position).map(b => ({ book_id: b.books.id }))
        }));
        if (sectionsUI.length === 0 && books && books.length > 0) {
          sectionsUI.push({ title: 'General', description: '', books: books.map(b => ({ book_id: b.books.id })) });
        }
        setSections(sectionsUI);
        setEditingPathId(pathId);
        setIsAddingPath(true);
      } else {
        addToast({ message: 'Failed to fetch path data.', type: 'error' });
      }
    } catch (err) {
      console.error(err);
      addToast({ message: 'Error fetching path details.', type: 'error' });
    }
  };

  return (
    <div>
      {!isAddingPath ? (
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-display font-bold text-text">Learning Paths</h3>
              <p className="text-text3 text-sm mt-1">Structured curriculum for guided learning</p>
            </div>
            <button onClick={() => setIsAddingPath(true)} className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all flex items-center gap-2 shadow-lg shadow-purple-500/20">
              <Plus className="w-5 h-5" /> Create Learning Path
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {learningPaths.map((path) => (
              <div key={path.id} className="bg-bg2 p-4 md:p-6 lg:p-8 rounded-2xl md:rounded-[32px] border border-border shadow-sm hover:shadow-xl transition-all group relative overflow-hidden cursor-pointer" onClick={() => onPreviewPath(path)}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-purple-600/10 transition-colors" />
                <div className="relative z-10 space-y-6">
                  {path.cover ? (
                    <img src={path.cover} alt={path.title} className="w-14 h-14 rounded-2xl object-cover shadow-inner" />
                  ) : (
                    <div className="w-14 h-14 bg-accent-soft rounded-2xl flex items-center justify-center text-purple-600 shadow-inner">
                      <BookOpen className="w-7 h-7" />
                    </div>
                  )}
                  <h4 className="text-xl font-bold text-text leading-tight">{path.title}</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-text3 uppercase">
                      <span>Path Completion</span>
                      <span className="text-purple-600">{path.progress}%</span>
                    </div>
                    <div className="h-2.5 bg-bg rounded-full overflow-hidden border border-border">
                      <div className="h-full bg-purple-600 rounded-full shadow-glow" style={{ width: `${path.progress}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <span className="text-xs font-bold text-text2">{path.lessons} Sections</span>
                    <div className="flex items-center gap-4">
                      <button onClick={(e) => { e.stopPropagation(); handleEditPathClick(path.id); }} className="text-sm font-bold text-purple-600 hover:underline">Edit</button>
                      <button onClick={(e) => { e.stopPropagation(); onDeletePath(path); }} className="text-sm font-bold text-red-500 hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-bg2 rounded-2xl border border-border p-8">
          <div className="max-w-4xl mx-auto relative">
            {isSubmitting && (
              <div className="absolute inset-0 bg-bg2/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl min-h-[400px]">
                <div className="w-16 h-16 border-4 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mb-4"></div>
                <h4 className="text-xl font-display font-bold text-text mb-2">Creating Learning Path...</h4>
                <p className="text-text3 text-sm text-center max-w-sm">Saving path details, difficulty level, and structuring section milestones.</p>
              </div>
            )}

            {pathSubmitMessage && (
              <div className="absolute inset-0 bg-bg2/95 backdrop-blur-md z-50 flex flex-col items-center justify-center rounded-2xl p-8 min-h-[400px]">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6">
                  {pathSubmitMessage.type === 'success' ? (
                    <div className="w-20 h-20 text-green-500 flex items-center justify-center text-5xl">&#10003;</div>
                  ) : (
                    <div className="w-20 h-20 text-red-500 flex items-center justify-center text-5xl">&#10007;</div>
                  )}
                </div>
                <h4 className="text-2xl font-display font-bold text-text mb-2">
                  {pathSubmitMessage.type === 'success' ? 'Creation Successful!' : 'Creation Failed'}
                </h4>
                <p className="text-text3 text-center max-w-md mb-8 font-medium">{pathSubmitMessage.text}</p>
                <button onClick={() => setPathSubmitMessage(null)} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                  {pathSubmitMessage.type === 'success' ? 'Create Another Path' : 'Try Again'}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-display font-bold text-text">{editingPathId ? 'Edit' : 'Create'} Learning Path</h3>
              <button onClick={() => { setIsAddingPath(false); setEditingPathId(null); setPathFormData({ title: '', description: '', difficulty_level: 'beginner', target_interests: '', tags: '', cover_url: '' }); setSections([]); }} className="text-text3 hover:text-text font-bold">
                Back to Management
              </button>
            </div>

            <form onSubmit={handleCreatePath} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-text2">Path Title *</label>
                  <input required type="text" value={pathFormData.title} onChange={e => setPathFormData({...pathFormData, title: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="e.g. Introduction to Calculus" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-text2">Difficulty Level</label>
                  <select value={pathFormData.difficulty_level} onChange={e => setPathFormData({...pathFormData, difficulty_level: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-text2">Target Interests (comma separated)</label>
                  <input type="text" value={pathFormData.target_interests} onChange={e => setPathFormData({...pathFormData, target_interests: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="e.g. Mathematics, Engineering" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-text2">Tags (comma separated)</label>
                  <input type="text" value={pathFormData.tags} onChange={e => setPathFormData({...pathFormData, tags: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="e.g. Calculus, Math" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-text2">Cover URL</label>
                  <input type="text" value={pathFormData.cover_url} onChange={e => setPathFormData({...pathFormData, cover_url: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="http://example.com/cover.jpg" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Description</label>
                <textarea rows="3" value={pathFormData.description} onChange={e => setPathFormData({...pathFormData, description: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none" placeholder="Enter path summary"></textarea>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <h4 className="text-lg font-bold text-text">Path Sections</h4>
                  <button type="button" onClick={addSectionSlot} className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition-all shadow-md shadow-purple-500/10">
                    <Plus className="w-3.5 h-3.5" /> Add Section
                  </button>
                </div>

                {sections.length === 0 ? (
                  <p className="text-sm text-text3 text-center py-8 bg-bg rounded-xl border border-dashed border-border">No sections created yet. Click "Add Section" to begin.</p>
                ) : (
                  <div className="space-y-6">
                    {sections.map((section, sIdx) => (
                      <div key={sIdx} className="p-6 bg-bg rounded-2xl border border-border relative space-y-4">
                        <button type="button" onClick={() => removeSectionSlot(sIdx)} className="absolute top-4 right-4 text-text3 hover:text-red-500 text-xs font-bold">Remove Section</button>
                        <div className="space-y-2 max-w-md">
                          <label className="text-xs font-bold text-text3">Section {sIdx + 1} Title *</label>
                          <input required type="text" value={section.title} onChange={e => handleSectionTitleChange(sIdx, e.target.value)} className="w-full bg-bg2 border border-border rounded-lg px-3 py-2 text-sm text-text focus:ring-2 focus:ring-purple-500/20 outline-none" placeholder="e.g. Basic Concepts" />
                        </div>
                        <div className="space-y-2 max-w-md">
                          <label className="text-xs font-bold text-text3">Section {sIdx + 1} Description</label>
                          <textarea value={section.description || ''} onChange={e => handleSectionDescriptionChange(sIdx, e.target.value)} className="w-full bg-bg2 border border-border rounded-lg px-3 py-2 text-sm text-text focus:ring-2 focus:ring-purple-500/20 outline-none resize-y min-h-[60px]" placeholder="Brief description of this section's goals"></textarea>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-t border-border/50 pt-3">
                            <h5 className="text-xs font-bold text-text2">Books in this Section</h5>
                            <button type="button" onClick={() => addBookToSection(sIdx)} className="flex items-center gap-1 px-2.5 py-1 bg-purple-600/10 text-purple-600 rounded-lg text-[10px] font-bold hover:bg-purple-600/20 transition-all">
                              <Plus className="w-3 h-3" /> Add Book
                            </button>
                          </div>
                          {section.books.length === 0 ? (
                            <p className="text-xs text-text3 py-2">No books added to this section.</p>
                          ) : (
                            <div className="space-y-3">
                              {section.books.map((b, bIdx) => (
                                <div key={bIdx} className="flex items-center gap-3 bg-bg2/50 p-3 rounded-xl border border-border/50">
                                  <div className="flex-1">
                                    <select required value={b.book_id} onChange={e => handleSectionBookChange(sIdx, bIdx, e.target.value)} className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text focus:ring-2 focus:ring-purple-500/20 outline-none">
                                      <option value="">Select Book</option>
                                      {booksList.map(item => (
                                        <option key={item.id} value={item.id}>{item.title} by {item.author}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <button type="button" onClick={() => removeBookFromSection(sIdx, bIdx)} className="text-xs text-text3 hover:text-red-500 font-bold px-2">Remove</button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold transition-all hover:bg-purple-700 shadow-lg shadow-purple-500/20">
                  {isSubmitting ? 'Processing...' : (editingPathId ? 'Update Path' : 'Create Path')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLearningPathsTab;
