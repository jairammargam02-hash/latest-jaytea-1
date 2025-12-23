import React, { useState, useEffect, useRef } from 'react';
import { CMSService } from '../../services/cms';
import { ContentPage, SEOConfig } from '../../types';
import { Button, Input, Textarea, Card, HTMLRichTextEditor } from '../../components/UI';
import { Save, Globe, Search, Code, Share2, Type, Plus, Trash2, ExternalLink, HelpCircle, Eye, Upload, X, ImageIcon } from 'lucide-react';

export const PageEditor: React.FC = () => {
  const [pages, setPages] = useState<ContentPage[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ContentPage | null>(null);
  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content');
  const [activeSEOTab, setActiveSEOTab] = useState<'basic' | 'social' | 'advanced'>('basic');
  const [isNewPage, setIsNewPage] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadPages();
  }, []);

  const loadPages = () => {
    setPages(CMSService.getAllPages());
  };

  useEffect(() => {
    if (selectedPageId) {
      const page = pages.find(p => p.id === selectedPageId);
      if (page) {
        setFormData(JSON.parse(JSON.stringify(page))); // Deep copy
        setIsNewPage(false);
      }
    }
  }, [selectedPageId, pages]);

  const handleCreateNew = () => {
    const newPage = CMSService.createEmptyPage();
    setFormData(newPage);
    setSelectedPageId(null);
    setIsNewPage(true);
    setActiveTab('content');
  };

  const handleDelete = () => {
    if (!formData) return;
    
    // Prevent deleting Home
    if (formData.slug === '/') {
      setNotification({ msg: 'Cannot delete the Home page.', type: 'error' });
      return;
    }

    if (window.confirm(`Are you sure you want to delete "${formData.title}"? This action cannot be undone.`)) {
      if (!isNewPage) {
        CMSService.deletePage(formData.id);
      }
      loadPages();
      setFormData(null);
      setSelectedPageId(null);
      setNotification({ msg: 'Page deleted successfully.', type: 'success' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleSave = () => {
    if (formData) {
      // Basic Validation
      if (!formData.title || !formData.slug) {
        setNotification({ msg: 'Title and Slug are required.', type: 'error' });
        return;
      }

      // JSON-LD Validation
      if (formData.seo.jsonLd) {
        try {
          JSON.parse(formData.seo.jsonLd);
        } catch (e) {
          setNotification({ msg: 'Invalid JSON-LD format. Please check your JSON syntax.', type: 'error' });
          setActiveTab('seo');
          setActiveSEOTab('advanced');
          return;
        }
      }

      if (isNewPage) {
        const exists = pages.find(p => p.slug === formData.slug);
        if (exists) {
           setNotification({ msg: 'Page with this Slug already exists.', type: 'error' });
           return;
        }
      }

      CMSService.savePage(formData);
      loadPages();
      if (isNewPage) {
        setSelectedPageId(formData.id);
      }
      
      setNotification({ msg: 'Page saved successfully!', type: 'success' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleSEOChange = (key: keyof SEOConfig, value: string | boolean) => {
    if (formData) {
      setFormData({
        ...formData,
        seo: { ...formData.seo, [key]: value }
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && formData) {
      if (file.size > 2 * 1024 * 1024) {
        setNotification({ msg: 'Image size too large (Max 2MB)', type: 'error' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, coverImage: reader.result as string });
        setNotification({ msg: 'Page cover image uploaded.', type: 'success' });
        setTimeout(() => setNotification(null), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h1 className="text-2xl font-bold font-serif text-stone-900">Page & SEO Manager</h1>
           <p className="text-sm text-stone-500">Manage website content, meta tags, and structured data.</p>
        </div>
        <div className="flex gap-4 items-center">
          {notification && (
            <div className={`px-4 py-2 rounded-md text-sm border animate-fade-in ${notification.type === 'success' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200'}`}>
              {notification.msg}
            </div>
          )}
          <Button onClick={handleCreateNew} size="sm" className="flex items-center gap-2">
            <Plus size={16} /> Create New Page
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Page List Sidebar */}
        <div className="col-span-12 md:col-span-3">
          <Card className="overflow-hidden h-fit sticky top-6">
            <div className="bg-stone-50 p-3 border-b border-stone-200 font-medium text-sm text-stone-500 uppercase flex justify-between items-center">
              <span>All Pages</span>
              <span className="bg-stone-200 text-stone-600 px-1.5 py-0.5 rounded text-xs">{pages.length}</span>
            </div>
            <div className="divide-y divide-stone-100 max-h-[70vh] overflow-y-auto">
              {pages.map(page => (
                <button
                  key={page.id}
                  onClick={() => setSelectedPageId(page.id)}
                  className={`w-full text-left px-4 py-3 text-sm flex justify-between items-center transition-colors hover:bg-stone-50 ${
                    selectedPageId === page.id ? 'bg-brand-50 text-brand-700 border-l-4 border-l-brand-500' : ''
                  }`}
                >
                  <span className="font-medium truncate">{page.title}</span>
                  <span className="text-xs text-stone-400 ml-2">{page.slug}</span>
                </button>
              ))}
              {pages.length === 0 && <div className="p-4 text-center text-xs text-stone-400">No pages found</div>}
            </div>
          </Card>
        </div>

        {/* Editor Area */}
        <div className="col-span-12 md:col-span-9">
          {formData ? (
            <div className="space-y-6">
              
              {/* Top Meta Card */}
              <Card className="p-6 bg-white">
                 <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h2 className="font-bold text-lg flex items-center gap-2">
                      {isNewPage ? <span className="text-green-600">Creating New Page</span> : <span>Editing: {formData.title}</span>}
                    </h2>
                    {!isNewPage && (
                       <a href={`#${formData.slug}`} target="_blank" rel="noreferrer" className="text-xs text-brand-600 flex items-center gap-1 hover:underline">
                         View Live <ExternalLink size={12}/>
                       </a>
                    )}
                 </div>
                 
                 <div className="grid md:grid-cols-2 gap-6">
                    <Input 
                      label="Page Title" 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})} 
                      placeholder="e.g., Careers"
                    />
                    <div>
                      <Input 
                        label="Slug (URL Path)" 
                        value={formData.slug} 
                        onChange={e => setFormData({...formData, slug: e.target.value})}
                        disabled={!isNewPage} // Lock slug for existing pages
                        className={!isNewPage ? "bg-stone-50 cursor-not-allowed" : ""}
                        placeholder="e.g., /careers"
                      />
                      {!isNewPage && <p className="text-[10px] text-stone-400 mt-1">Slug is locked for existing pages to prevent SEO issues.</p>}
                    </div>
                 </div>
              </Card>

              {/* Tabs Header */}
              <div className="flex border-b border-stone-200">
                <button
                  onClick={() => setActiveTab('content')}
                  className={`px-6 py-3 text-sm font-medium flex items-center gap-2 transition-colors ${
                    activeTab === 'content' 
                      ? 'border-b-2 border-brand-600 text-brand-600' 
                      : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <Type size={18} /> Content Editor
                </button>
                <button
                  onClick={() => setActiveTab('seo')}
                  className={`px-6 py-3 text-sm font-medium flex items-center gap-2 transition-colors ${
                    activeTab === 'seo' 
                      ? 'border-b-2 border-brand-600 text-brand-600' 
                      : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <Search size={18} /> SEO & Metadata
                </button>
              </div>

              {/* CONTENT EDITOR TAB */}
              {activeTab === 'content' && (
                <div className="animate-in fade-in duration-300 space-y-6">
                  
                  {/* Image Upload */}
                  <Card className="p-6">
                    <h3 className="font-bold mb-3 text-sm text-stone-700">Hero / Cover Image</h3>
                    {!formData.coverImage ? (
                       <div className="border-2 border-dashed border-stone-300 rounded-lg p-6 bg-stone-50 hover:bg-stone-100 transition-colors text-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                         <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                         <ImageIcon className="mx-auto text-stone-400 mb-2" />
                         <p className="text-sm font-medium text-stone-700">Click to upload image</p>
                         <p className="text-xs text-stone-400">Used for Page Hero & Open Graph</p>
                       </div>
                    ) : (
                       <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-stone-200 bg-stone-100 group">
                         <img src={formData.coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
                         <div className="absolute top-2 right-2 flex gap-2">
                             <button onClick={() => setFormData({...formData, coverImage: ''})} className="bg-white/90 p-2 rounded-full hover:text-red-600 shadow-sm backdrop-blur">
                               <X size={16} />
                            </button>
                         </div>
                       </div>
                    )}
                  </Card>

                  {/* Rich Text Editor */}
                  <div className="bg-white rounded-lg border border-stone-200 shadow-sm p-4">
                    <div className="mb-2">
                       <p className="text-xs font-bold text-stone-500 uppercase">Main Page Content</p>
                    </div>
                    <HTMLRichTextEditor 
                      value={formData.content}
                      onChange={(val) => setFormData({...formData, content: val})}
                    />
                  </div>
                </div>
              )}

              {/* SEO TAB */}
              {activeTab === 'seo' && (
                <div className="animate-in fade-in duration-300">
                  <div className="grid grid-cols-12 gap-6">
                    {/* SEO Sub-sidebar */}
                    <div className="col-span-3 space-y-1">
                       <button 
                         onClick={() => setActiveSEOTab('basic')}
                         className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeSEOTab === 'basic' ? 'bg-blue-50 text-blue-700' : 'hover:bg-stone-100 text-stone-600'}`}
                       >
                         Basic Meta
                       </button>
                       <button 
                         onClick={() => setActiveSEOTab('social')}
                         className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeSEOTab === 'social' ? 'bg-purple-50 text-purple-700' : 'hover:bg-stone-100 text-stone-600'}`}
                       >
                         Social Media (OG)
                       </button>
                       <button 
                         onClick={() => setActiveSEOTab('advanced')}
                         className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeSEOTab === 'advanced' ? 'bg-orange-50 text-orange-700' : 'hover:bg-stone-100 text-stone-600'}`}
                       >
                         Advanced (JSON-LD)
                       </button>
                    </div>

                    {/* SEO Content Area */}
                    <div className="col-span-9">
                      <Card className="p-6 min-h-[400px]">
                        
                        {/* BASIC SEO */}
                        {activeSEOTab === 'basic' && (
                          <div className="grid lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                              <div className="flex items-center gap-2 mb-2 text-blue-700 font-bold border-b pb-2">
                                 <Globe size={18} />
                                 <h2>Search Engine Listing</h2>
                              </div>
                              <Input 
                                  label="Meta Title (Browser Title)" 
                                  value={formData.seo.title}
                                  onChange={e => handleSEOChange('title', e.target.value)}
                                  placeholder="Page Title | Brand Name"
                              />
                              <Textarea 
                                  label="Meta Description" 
                                  rows={3}
                                  value={formData.seo.description}
                                  onChange={e => handleSEOChange('description', e.target.value)}
                                  placeholder="A brief summary of the page content..."
                              />
                              <Input 
                                  label="Keywords (Comma separated)" 
                                  value={formData.seo.keywords}
                                  onChange={e => handleSEOChange('keywords', e.target.value)}
                              />
                              <Input 
                                  label="Canonical URL" 
                                  value={formData.seo.canonicalUrl || ''}
                                  onChange={e => handleSEOChange('canonicalUrl', e.target.value)}
                                  placeholder="https://jaytea.com/..."
                              />
                              <div className="pt-4 border-t mt-4">
                                <label className="flex items-center gap-3 cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    checked={formData.seo.noIndex}
                                    onChange={e => handleSEOChange('noIndex', e.target.checked)}
                                    className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                                  />
                                  <span className="text-sm font-medium text-red-700">
                                    Prevent search engines from indexing this page (NoIndex)
                                  </span>
                                </label>
                              </div>
                            </div>
                            {/* Google Preview */}
                            <div className="bg-stone-50 p-4 rounded border border-stone-200">
                               <p className="text-xs font-bold text-stone-400 uppercase mb-3 flex items-center gap-1"><Eye size={12}/> Live Google Preview</p>
                               <div className="bg-white p-4 rounded border border-stone-100 shadow-sm select-none">
                                  <div className="flex items-center gap-2 mb-1">
                                    <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-xs text-brand-600 font-bold">J</div>
                                    <div className="flex flex-col">
                                      <span className="text-xs text-stone-800 font-medium">JAYTEA</span>
                                      <span className="text-[10px] text-stone-500">https://jaytea.com › {formData.slug.replace(/^\//, '')}</span>
                                    </div>
                                  </div>
                                  <h3 className="text-lg text-[#1a0dab] hover:underline cursor-pointer truncate font-medium">
                                    {formData.seo.title || formData.title}
                                  </h3>
                                  <p className="text-sm text-stone-600 mt-1 line-clamp-2">
                                    {formData.seo.description || "No description provided. Google will generate one from the page content."}
                                  </p>
                               </div>
                            </div>
                          </div>
                        )}

                        {/* SOCIAL SEO */}
                        {activeSEOTab === 'social' && (
                          <div className="grid lg:grid-cols-2 gap-8">
                            <div className="space-y-6">
                              {/* Facebook / OG */}
                              <div className="space-y-3">
                                <div className="flex items-center gap-2 text-purple-700 font-bold border-b pb-2">
                                  <Share2 size={18} />
                                  <h2>Open Graph (Facebook / LinkedIn)</h2>
                                </div>
                                <Input 
                                    label="OG Title" 
                                    value={formData.seo.ogTitle || ''}
                                    onChange={e => handleSEOChange('ogTitle', e.target.value)}
                                    placeholder="Defaults to Meta Title"
                                />
                                <Textarea 
                                    label="OG Description" 
                                    rows={2}
                                    value={formData.seo.ogDescription || ''}
                                    onChange={e => handleSEOChange('ogDescription', e.target.value)}
                                    placeholder="Defaults to Meta Description"
                                />
                                <Input 
                                    label="OG Image URL" 
                                    value={formData.seo.ogImage || ''}
                                    onChange={e => handleSEOChange('ogImage', e.target.value)}
                                    placeholder="https://..."
                                />
                              </div>

                              {/* Twitter */}
                              <div className="space-y-3 pt-4 border-t">
                                <div className="flex items-center gap-2 text-sky-600 font-bold pb-1">
                                  <h2>Twitter Card</h2>
                                </div>
                                <Input 
                                    label="Twitter Title" 
                                    value={formData.seo.twitterTitle || ''}
                                    onChange={e => handleSEOChange('twitterTitle', e.target.value)}
                                    placeholder="Defaults to OG Title"
                                />
                                <Textarea 
                                    label="Twitter Description" 
                                    rows={2}
                                    value={formData.seo.twitterDescription || ''}
                                    onChange={e => handleSEOChange('twitterDescription', e.target.value)}
                                    placeholder="Defaults to OG Description"
                                />
                                 <Input 
                                    label="Twitter Image URL" 
                                    value={formData.seo.twitterImage || ''}
                                    onChange={e => handleSEOChange('twitterImage', e.target.value)}
                                    placeholder="Defaults to OG Image"
                                />
                              </div>
                            </div>

                            {/* Social Preview */}
                             <div className="bg-stone-50 p-4 rounded border border-stone-200">
                               <p className="text-xs font-bold text-stone-400 uppercase mb-3 flex items-center gap-1"><Eye size={12}/> Live Social Preview</p>
                               <div className="bg-white rounded border border-stone-300 overflow-hidden shadow-sm select-none max-w-sm mx-auto lg:mx-0">
                                  <div className="h-40 bg-stone-100 relative border-b border-stone-100">
                                     {(formData.seo.ogImage || formData.coverImage) ? (
                                       <img src={formData.seo.ogImage || formData.coverImage} alt="OG Preview" className="w-full h-full object-cover" />
                                     ) : (
                                       <div className="flex items-center justify-center h-full text-stone-400 text-xs font-medium">No Image Set</div>
                                     )}
                                  </div>
                                  <div className="p-3 bg-[#f0f2f5] border-t border-stone-200">
                                    <p className="text-[10px] text-stone-500 uppercase font-bold mb-0.5">JAYTEA.COM</p>
                                    <h3 className="text-sm font-bold text-stone-900 leading-tight mb-1 truncate">
                                      {formData.seo.ogTitle || formData.seo.title || formData.title}
                                    </h3>
                                    <p className="text-xs text-stone-600 line-clamp-2">
                                      {formData.seo.ogDescription || formData.seo.description || "No description provided."}
                                    </p>
                                  </div>
                                </div>
                               <p className="text-[10px] text-stone-400 mt-2 text-center">Preview approximates appearance on Facebook/LinkedIn</p>
                            </div>
                          </div>
                        )}

                        {/* ADVANCED SEO */}
                        {activeSEOTab === 'advanced' && (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-2 text-orange-700 font-bold border-b pb-2">
                               <Code size={18} />
                               <h2>Structured Data (JSON-LD)</h2>
                            </div>
                            <div className="flex gap-2 items-start bg-blue-50 p-3 rounded text-xs text-blue-800 mb-4 border border-blue-100">
                               <HelpCircle size={16} className="shrink-0 mt-0.5" />
                               <div className="space-y-1">
                                 <p className="font-semibold">Schema.org Structured Data</p>
                                 <p>Paste valid JSON-LD code here to provide rich results to Google (e.g., FAQPage, Organization, LocalBusiness). We automatically validate this JSON before saving.</p>
                                 <a href="https://search.google.com/test/rich-results" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline hover:text-blue-900 mt-1">
                                   Validate with Google Rich Results Test <ExternalLink size={10}/>
                                 </a>
                               </div>
                            </div>
                            <Textarea 
                                label="JSON Schema" 
                                rows={12}
                                value={formData.seo.jsonLd || ''}
                                onChange={e => handleSEOChange('jsonLd', e.target.value)}
                                className="font-mono text-xs bg-stone-50"
                                placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "Organization",\n  "url": "https://www.jaytea.com",\n  "logo": "https://www.jaytea.com/logo.png"\n}`}
                            />
                            <Input 
                                label="Content Author" 
                                value={formData.seo.author || ''}
                                onChange={e => handleSEOChange('author', e.target.value)}
                                placeholder="JAYTEA Team"
                            />
                          </div>
                        )}

                      </Card>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Bar */}
              <div className="flex justify-between items-center sticky bottom-6 bg-white/90 backdrop-blur p-4 rounded-lg shadow border border-stone-200 z-10">
                <Button variant="danger" size="sm" onClick={handleDelete} disabled={isNewPage} className={isNewPage ? 'invisible' : ''}>
                  <Trash2 size={16} className="mr-2"/> Delete Page
                </Button>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => { setFormData(null); setSelectedPageId(null); setIsNewPage(false); }}>Cancel</Button>
                  <Button onClick={handleSave} className="flex items-center gap-2 px-6">
                    <Save size={18} /> {isNewPage ? 'Create Page' : 'Save Changes'}
                  </Button>
                </div>
              </div>

            </div>
          ) : (
             <div className="h-96 flex flex-col items-center justify-center text-stone-400 bg-stone-50 rounded-lg border-2 border-dashed border-stone-200">
               <Globe size={48} className="mb-4 opacity-20" />
               <p className="text-lg font-medium">Select a page to edit</p>
               <p className="text-sm mb-4">or create a new one to grow your site</p>
               <Button onClick={handleCreateNew} variant="outline" className="flex items-center gap-2">
                 <Plus size={16} /> Create New Page
               </Button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};