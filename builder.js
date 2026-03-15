/**
 * builder.js
 * Advanced Resume Builder Engine
 */

document.addEventListener('DOMContentLoaded', () => {

    // 1. Template Loading & Switching
    const urlParams = new URLSearchParams(window.location.search);
    const initialTemplate = urlParams.get('template') || localStorage.getItem('selectedTemplate') || 'template1';
    
    function applyTemplate(name) {
        document.getElementById('template-css').href = `templates/${name}.css`;
        localStorage.setItem('selectedTemplate', name);
    }
    
    applyTemplate(initialTemplate);

    window.changeTemplate = (name) => {
        applyTemplate(name);
    };

    // 2. Simple Data Binding (Text Inputs)
    const bindingMap = {
        'inp-name': 'preview-name',
        'inp-title': 'preview-title',
        'inp-email': 'preview-email',
        'inp-phone': 'preview-phone',
        'inp-location': 'preview-location',
        'inp-summary': 'preview-summary',
        'inp-linkedin': 'preview-linkedin',
        'inp-github': 'preview-github',
        'inp-portfolio': 'preview-portfolio'
    };

    for (const [inputId, previewId] of Object.entries(bindingMap)) {
        const inputEl = document.getElementById(inputId);
        const previewEl = document.getElementById(previewId);
        const wrapperId = `wrap-${inputId.replace('inp-', '')}`;
        const wrapperEl = document.getElementById(wrapperId);

        if (inputEl && previewEl) {
            inputEl.addEventListener('input', (e) => {
                const val = e.target.value.trim();
                previewEl.innerText = val;
                
                // Show/Hide specific fields or entire header
                if (wrapperEl) wrapperEl.style.display = val ? '' : 'none';
                
                // Show/Hide Header based on Name/Title/Profile presence
                const header = document.querySelector('.cv-header');
                const anyMainInfo = ['inp-name', 'inp-title', 'inp-email', 'inp-phone', 'inp-location'].some(id => document.getElementById(id).value.trim());
                if (header) header.style.display = anyMainInfo ? '' : 'none';

                // Show/Hide Summary Section
                if (inputId === 'inp-summary') {
                    document.querySelector('.cv-summary-section').style.display = val ? 'block' : 'none';
                }
            });
        }
    }

    // Hide wrappers initially
    ['email', 'phone', 'location', 'linkedin', 'github', 'portfolio'].forEach(id => {
        const el = document.getElementById(`wrap-${id}`) || document.querySelector(`.cv-contact-${id}`);
        if(el) el.style.display = 'none';
    });

    // 3. Profile Image Upload
    const imageInput = document.getElementById('inp-image');
    const previewImage = document.getElementById('preview-image');

    imageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                previewImage.src = event.target.result;
                previewImage.style.display = 'block';
            }
            reader.readAsDataURL(file);
        } else {
            previewImage.src = '';
            previewImage.style.display = 'none';
        }
    });

    // 4. Dynamic Multi-Entry Systems (Experience, Education, Projects)
    let state = {
        experience: [],
        education: [],
        projects: [],
        certs: [],
        langs: []
    };

    const listenersList = [];

    // Helper: Render Dynamic Forms
    function renderForm(type, containerId, fields, title) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        state[type].forEach((item, index) => {
            const box = document.createElement('div');
            box.className = 'dynamic-entry-box';
            let html = `<div class="fw-bold mb-2 text-primary">${title} ${index + 1}</div>`;
            if (state[type].length > 1) {
                html += `<i class="bi bi-trash-fill delete-entry-btn" onclick="removeDynamicItem('${type}', ${item.id})"></i>`;
            }
            html += '<div class="row g-2">';
            fields.forEach(f => {
                html += `
                <div class="${f.col}">
                    <label class="form-label small fw-medium">${f.label}</label>
                    ${f.type === 'textarea' 
                        ? `<textarea class="form-control" data-type="${type}" data-id="${item.id}" data-field="${f.key}" rows="2">${item[f.key]}</textarea>`
                        : `<input type="text" class="form-control" data-type="${type}" data-id="${item.id}" data-field="${f.key}" value="${item[f.key]}">`
                    }
                </div>`;
            });
            html += '</div>';
            box.innerHTML = html;
            container.appendChild(box);
        });
        attachDynamicListeners(containerId);
        renderPreview(type);
    }

    // Helper: Attach Listeners to dynamic form inputs
    function attachDynamicListeners(containerId) {
        const inputs = document.querySelectorAll(`#${containerId} input, #${containerId} textarea`);
        inputs.forEach(input => {
            input.addEventListener('input', (e) => {
                const type = e.target.getAttribute('data-type');
                const id = parseInt(e.target.getAttribute('data-id'));
                const field = e.target.getAttribute('data-field');
                const idx = state[type].findIndex(x => x.id === id);
                if(idx > -1) {
                    state[type][idx][field] = e.target.value;
                    renderPreview(type);
                }
            });
        });
    }

    // Export Dynamic Adders/Removers to window
    window.addExperience = () => { state.experience.push({ id: Date.now(), title: '', company: '', duration: '', desc: '' }); renderForm('experience', 'experience-container', [{key:'title',label:'Job Title',col:'col-md-6'},{key:'company',label:'Company',col:'col-md-6'},{key:'duration',label:'Duration',col:'col-12'},{key:'desc',label:'Description',col:'col-12',type:'textarea'}], 'Experience'); };
    window.addEducation = () => { state.education.push({ id: Date.now(), degree: '', uni: '', year: '', gpa: '' }); renderForm('education', 'education-container', [{key:'degree',label:'Degree',col:'col-md-6'},{key:'uni',label:'University',col:'col-md-6'},{key:'year',label:'Year',col:'col-md-6'},{key:'gpa',label:'GPA/Grade',col:'col-md-6'}], 'Education'); };
    window.addProject = () => { state.projects.push({ id: Date.now(), name: '', tech: '', desc: '' }); renderForm('projects', 'projects-container', [{key:'name',label:'Project Name',col:'col-md-6'},{key:'tech',label:'Tech Used',col:'col-md-6'},{key:'desc',label:'Description',col:'col-12',type:'textarea'}], 'Project'); };
    window.addCert = () => { state.certs.push({ id: Date.now(), name: '', org: '', year: '' }); renderForm('certs', 'certs-container', [{key:'name',label:'Certificate Name',col:'col-12'},{key:'org',label:'Organization',col:'col-md-8'},{key:'year',label:'Year',col:'col-md-4'}], 'Certification'); };
    window.addLang = () => { state.langs.push({ id: Date.now(), name: '', level: '' }); renderForm('langs', 'langs-container', [{key:'name',label:'Language',col:'col-md-6'},{key:'level',label:'Proficiency',col:'col-md-6'}], 'Language'); };
    
    window.removeDynamicItem = (type, id) => { state[type] = state[type].filter(x => x.id !== id); renderDynamicSystems(); };

    // Helper: Render Dynamic Previews
    function renderPreview(type) {
        let hasData = false;
        if (type === 'experience') {
            const list = state.experience.filter(x => x.title || x.company);
            hasData = list.length > 0;
            document.getElementById('preview-experience-list').innerHTML = list.map(x => `
                <div class="cv-item"><div class="cv-item-header"><h4 class="cv-item-title">${x.title||''}</h4><span class="cv-item-meta">${x.duration||''}</span></div><div class="cv-item-subtitle">${x.company||''}</div><p class="cv-item-desc">${x.desc||''}</p></div>
            `).join('');
            document.querySelector('.cv-experience-section').style.display = hasData ? 'block' : 'none';
        }
        if (type === 'education') {
            const list = state.education.filter(x => x.degree || x.uni);
            hasData = list.length > 0;
            document.getElementById('preview-education-list').innerHTML = list.map(x => `
                <div class="cv-item"><div class="cv-item-header"><h4 class="cv-item-title">${x.degree||''}</h4><span class="cv-item-meta">${x.year||''}</span></div><div class="cv-item-subtitle"><span>${x.uni||''}</span> ${x.gpa ? `• <span>${x.gpa}</span>` : ''}</div></div>
            `).join('');
            document.querySelector('.cv-education-section').style.display = hasData ? 'block' : 'none';
        }
        if (type === 'projects') {
            const list = state.projects.filter(x => x.name);
            hasData = list.length > 0;
            document.getElementById('preview-projects-list').innerHTML = list.map(x => `
                <div class="cv-item"><div class="cv-item-header"><h4 class="cv-item-title">${x.name||''}</h4><span class="cv-item-meta">${x.tech||''}</span></div><p class="cv-item-desc">${x.desc||''}</p></div>
            `).join('');
            document.querySelector('.cv-projects-section').style.display = hasData ? 'block' : 'none';
        }
        if (type === 'certs') {
            const list = state.certs.filter(x => x.name);
            hasData = list.length > 0;
            document.getElementById('preview-certs-list').innerHTML = list.map(x => `
                <li><div class="fw-bold" style="color:var(--primary-color)">${x.name||''}</div><div style="font-size:0.85em;">${x.org||''} ${x.year ? `- ${x.year}` : ''}</div></li>
            `).join('');
            document.querySelector('.cv-certs-section').style.display = hasData ? 'block' : 'none';
        }
        if (type === 'langs') {
            const list = state.langs.filter(x => x.name);
            hasData = list.length > 0;
            document.getElementById('preview-langs-list').innerHTML = list.map(x => `
                <li>${x.name}${x.level ? `: <span style="opacity:0.8; font-size:0.9em;">${x.level}</span>` : ''}</li>
            `).join('');
            document.querySelector('.cv-langs-section').style.display = hasData ? 'block' : 'none';
        }
    }

    function renderDynamicSystems() {
        renderForm('experience', 'experience-container', [{key:'title',label:'Job Title',col:'col-md-6'},{key:'company',label:'Company',col:'col-md-6'},{key:'duration',label:'Duration',col:'col-12'},{key:'desc',label:'Description',col:'col-12',type:'textarea'}], 'Experience');
        renderForm('education', 'education-container', [{key:'degree',label:'Degree',col:'col-md-6'},{key:'uni',label:'University',col:'col-md-6'},{key:'year',label:'Year',col:'col-md-6'},{key:'gpa',label:'GPA/Grade',col:'col-md-6'}], 'Education');
        renderForm('projects', 'projects-container', [{key:'name',label:'Project Name',col:'col-md-6'},{key:'tech',label:'Tech Used',col:'col-md-6'},{key:'desc',label:'Description',col:'col-12',type:'textarea'}], 'Project');
        renderForm('certs', 'certs-container', [{key:'name',label:'Certificate Name',col:'col-12'},{key:'org',label:'Organization',col:'col-md-8'},{key:'year',label:'Year',col:'col-md-4'}], 'Certification');
        renderForm('langs', 'langs-container', [{key:'name',label:'Language',col:'col-md-6'},{key:'level',label:'Proficiency',col:'col-md-6'}], 'Language');
    }
    
    // Initial Render
    renderDynamicSystems();


    // 5. Skills & Interests Engine
    let skills = [];
    let interests = [];
    
    function renderSimpleList(type) {
        let arr = type === 'skills' ? skills : interests;
        let pId = `preview-${type}-list`;
        let bId = `${type}-badge-container`;
        
        let bc = document.getElementById(bId);
        bc.innerHTML = '';
        arr.forEach((item, index) => {
            let badge = document.createElement('span');
            badge.className = 'badge bg-primary d-flex align-items-center gap-1 p-2';
            badge.innerHTML = `${item} <i class="bi bi-x-circle text-white ms-1" style="cursor:pointer;" onclick="removeItem('${type}', ${index})"></i>`;
            bc.appendChild(badge);
        });

        const previewSection = document.querySelector(`.cv-${type}-section`);
        if (previewSection) previewSection.style.display = arr.length > 0 ? 'block' : 'none';

        let pl = document.getElementById(pId);
        pl.innerHTML = '';
        arr.forEach(item => {
            let li = document.createElement('li');
            li.innerText = item;
            pl.appendChild(li);
        });
    }

    window.removeItem = (type, index) => {
        if(type === 'skills') skills.splice(index, 1);
        if(type === 'interests') interests.splice(index, 1);
        renderSimpleList(type);
    };

    document.getElementById('btn-add-skill').addEventListener('click', () => {
        const val = document.getElementById('inp-skill-text').value.trim();
        if(val) { skills.push(val); document.getElementById('inp-skill-text').value=''; renderSimpleList('skills'); }
    });
    document.getElementById('btn-add-interest').addEventListener('click', () => {
        const val = document.getElementById('inp-interest-text').value.trim();
        if(val) { interests.push(val); document.getElementById('inp-interest-text').value=''; renderSimpleList('interests'); }
    });

    renderSimpleList('skills');
    renderSimpleList('interests');

    // 6. Interactive Leaflet Map
    let map = null;
    let marker = null;
    const updateMapBtn = document.getElementById('btn-update-map');
    const locationInput = document.getElementById('inp-location');
    const mapPreview = document.getElementById('resume-map');
    const mapWrapper = document.getElementById('resume-map-wrapper');

    updateMapBtn.addEventListener('click', () => {

        const query = locationInput.value.trim();
        if (!query) return;
        
        // Simple Nominatim API to get lat/long
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
            if(data && data.length > 0) {
                const lat = data[0].lat;
                const lon = data[0].lon;
                if(mapWrapper) mapWrapper.style.display = 'block';

                if(!map) {
                    map = L.map('resume-map', { zoomControl: false, attributionControl: false }).setView([lat, lon], 10);
                    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png').addTo(map);
                    marker = L.marker([lat, lon]).addTo(map);
                } else {
                    map.setView([lat, lon], 10);
                    marker.setLatLng([lat, lon]);
                }
                
                // Set a small delay to ensure map tiles render before snapshot possible
                setTimeout(() => { if(map) map.invalidateSize(); }, 200);
            } else {
                alert("Location not found on map.");
            }
        }).catch(err => console.log(err));
    });

    // ─── Detect My GPS Location ──────────────────────────────────────────────────
    const detectBtn = document.getElementById('btn-detect-location');
    if (detectBtn) {
        detectBtn.addEventListener('click', () => {
            if (!navigator.geolocation) {
                alert('Geolocation is not supported by your browser.');
                return;
            }

            // Show loading state on button
            const origHTML = detectBtn.innerHTML;
            detectBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Detecting...';
            detectBtn.disabled = true;

            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;

                    try {
                        // Reverse geocode with Nominatim to get city/town name
                        const res = await fetch(
                            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&accept-language=en`,
                            { headers: { 'Accept-Language': 'en' } }
                        );
                        const geo = await res.json();

                        // Build a human-readable location string
                        const addr = geo.address || {};
                        const city = addr.city || addr.town || addr.village || addr.county || '';
                        const country = addr.country || '';
                        const locationStr = [city, country].filter(Boolean).join(', ') || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;

                        // Fill in the location input and fire input event to update preview
                        locationInput.value = locationStr;
                        locationInput.dispatchEvent(new Event('input'));

                        // Show map wrapper
                        if (mapWrapper) mapWrapper.style.display = 'block';

                        // Init or move the Leaflet map to the exact GPS coordinates
                        if (!map) {
                            map = L.map('resume-map', { zoomControl: false, attributionControl: false }).setView([lat, lon], 13);
                            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png').addTo(map);
                            marker = L.marker([lat, lon]).addTo(map);
                        } else {
                            map.flyTo([lat, lon], 13);
                            marker.setLatLng([lat, lon]);
                        }

                        setTimeout(() => { if (map) map.invalidateSize(); }, 300);

                    } catch (err) {
                        // Fallback — no reverse geocode, just show raw coordinates on map
                        locationInput.value = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
                        locationInput.dispatchEvent(new Event('input'));
                        if (mapWrapper) mapWrapper.style.display = 'block';
                        if (!map) {
                            map = L.map('resume-map', { zoomControl: false, attributionControl: false }).setView([lat, lon], 13);
                            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png').addTo(map);
                            marker = L.marker([lat, lon]).addTo(map);
                        } else {
                            map.flyTo([lat, lon], 13);
                            marker.setLatLng([lat, lon]);
                        }
                    }

                    // Restore button
                    detectBtn.innerHTML = origHTML;
                    detectBtn.disabled = false;
                },
                (err) => {
                    detectBtn.innerHTML = origHTML;
                    detectBtn.disabled = false;
                    if (err.code === 1) {
                        alert('Location access denied. Please allow location permission and try again.');
                    } else {
                        alert('Could not detect your location. Please try again or enter it manually.');
                    }
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        });
    }

    // 7. Universal Export Architecture
    const cvExportTemplate = document.getElementById('resume-export-template');
    const nameInput = document.getElementById('inp-name');
    
    function getSafeFilename(ext) {
        const name = nameInput.value.trim() ? nameInput.value.trim().replace(/\s+/g, '_') : 'Resume';
        return `${name}_Resume.${ext}`;
    }

    async function updateExportTemplate() {
        if (!cvExportTemplate) return;

        // Sync Basic Info
        const nameInputEl = document.getElementById('inp-name');
        const fullName = nameInputEl.value.trim() || 'Your Name';
        document.getElementById('export-name').innerText = fullName;
        document.getElementById('export-title').innerText = document.getElementById('inp-title').value.trim() || 'Professional Title';
        document.getElementById('export-email').innerText = document.getElementById('inp-email').value.trim() || 'email@example.com';
        document.getElementById('export-phone').innerText = document.getElementById('inp-phone').value.trim() || '+1 234 567 890';
        document.getElementById('export-location').innerText = document.getElementById('inp-location').value.trim() || 'City, Country';
        
        const summaryInp = document.getElementById('inp-summary');
        const summarySection = document.getElementById('export-summary-section');
        if (summarySection) {
            const summaryVal = summaryInp ? summaryInp.value.trim() : '';
            if (summaryVal) {
                summarySection.style.display = 'block';
                document.getElementById('export-summary').innerText = summaryVal;
            } else {
                summarySection.style.display = 'none';
            }
        }

        // Profile Image
        const previewImage = document.getElementById('preview-image');
        const exportImage = document.getElementById('export-image');
        if (previewImage && previewImage.src && previewImage.style.display !== 'none' && !previewImage.src.includes('placeholder')) {
            exportImage.src = previewImage.src;
            exportImage.parentElement.style.display = 'block';
        } else if (exportImage) {
            exportImage.parentElement.style.display = 'none';
        }

        // Socials
        const socialsContainer = document.getElementById('export-socials');
        if (socialsContainer) {
            socialsContainer.innerHTML = '';
            const linkedin = document.getElementById('inp-linkedin').value.trim();
            const github = document.getElementById('inp-github').value.trim();
            const portfolio = document.getElementById('inp-portfolio').value.trim();
            let socialHtml = [];
            if (linkedin) socialHtml.push(`LinkedIn: ${linkedin}`);
            if (github) socialHtml.push(`GitHub: ${github}`);
            if (portfolio) socialHtml.push(`Portfolio: ${portfolio}`);
            socialsContainer.innerHTML = socialHtml.join(' | ');
        }

        // Dynamic Lists (Experience, Education, Projects)
        const expList = document.getElementById('export-experience-list');
        if (expList) {
            expList.innerHTML = (state.experience || []).filter(x => x.title || x.company).map(x => `
                <div class="export-item">
                    <div class="export-item-header">
                        <span class="export-item-title">${x.title || 'Job Title'}</span>
                        <span class="export-item-meta">${x.duration || 'Duration'}</span>
                    </div>
                    <div class="export-item-subtitle">${x.company || 'Company'}</div>
                    <div class="export-item-desc">${x.desc || 'Description'}</div>
                </div>
            `).join('');
            document.getElementById('export-experience-section').style.display = expList.innerHTML ? 'block' : 'none';
        }

        const eduList = document.getElementById('export-education-list');
        if (eduList) {
            eduList.innerHTML = (state.education || []).filter(x => x.degree || x.uni).map(x => `
                <div class="export-item">
                    <div class="export-item-header">
                        <span class="export-item-title">${x.degree || 'Degree'}</span>
                        <span class="export-item-meta">${x.year || 'Year'}</span>
                    </div>
                    <div class="export-item-subtitle">${x.uni || 'University'} • ${x.gpa || 'GPA'}</div>
                </div>
            `).join('');
            document.getElementById('export-education-section').style.display = eduList.innerHTML ? 'block' : 'none';
        }

        const projList = document.getElementById('export-projects-list');
        if (projList) {
            projList.innerHTML = (state.projects || []).filter(x => x.name).map(x => `
                <div class="export-item">
                    <div class="export-item-header">
                        <span class="export-item-title">${x.name || 'Project Name'}</span>
                        <span class="export-item-meta">${x.tech || 'Tech Stack'}</span>
                    </div>
                    <div class="export-item-desc">${x.desc || 'Project Description'}</div>
                </div>
            `).join('');
            document.getElementById('export-projects-section').style.display = projList.innerHTML ? 'block' : 'none';
        }

        // Sidebar Lists
        document.getElementById('export-skills-list').innerHTML = (skills || []).map(s => `<li>${s}</li>`).join('');
        document.getElementById('export-certs-list').innerHTML = (state.certs || []).filter(c => c.name).map(c => `<li>${c.name} (${c.org}, ${c.year})</li>`).join('');
        document.getElementById('export-langs-list').innerHTML = (state.langs || []).filter(l => l.name).map(l => `<li>${l.name}: ${l.level}</li>`).join('');
        document.getElementById('export-interests-list').innerHTML = (interests || []).map(i => `<li>${i}</li>`).join('');

        // Map Snapshot
        const mapEl = document.getElementById('resume-map');
        const exportMapContainer = document.getElementById('export-map-container');
        const mapWrapper = document.getElementById('resume-map-wrapper');
        
        if (exportMapContainer) {
            exportMapContainer.innerHTML = '';
            // Only snapshot if the map wrapper is visible (meaning user has updated the map)
            if (mapEl && mapWrapper && mapWrapper.style.display !== 'none') {
                try {
                    const canvas = await html2canvas(mapEl, { useCORS: true, logging: false });
                    const img = document.createElement('img');
                    img.src = canvas.toDataURL('image/png');
                    img.className = 'static-export-map';
                    exportMapContainer.appendChild(img);
                } catch (err) {
                    console.error("Map Export Error:", err);
                }
            }
        }
    }

    // ─── Helper: trigger a named file download from a Blob ─────────────────────
    function triggerDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.style.display = 'none';
        link.href = url;
        link.setAttribute('download', filename);   // explicit attribute, not property
        document.body.appendChild(link);
        link.click();
        // Small delay before revoking so the browser has time to start the download
        setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }, 1500);
    }

    // ─── PDF Export — captures the LIVE visible resume preview ─────────────────
    document.getElementById('download-pdf-btn').addEventListener('click', async function() {
        const btn = this;
        const oText = btn.innerHTML;
        btn.innerHTML = '<i class="bi bi-hourglass-split me-1"></i> Generating...';
        btn.disabled = true;

        try {
            // Build filename
            const rawName = (document.getElementById('inp-name').value || '').trim();
            const safeName = rawName
                ? rawName.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_')
                : 'Resume';
            const filename = safeName + '_Resume.pdf';

            console.log('[CV Export v5] PDF filename:', filename);

            // Target the live visible resume — it has real dimensions
            const resumeEl = document.getElementById('cv-document');

            // Temporarily scroll the preview panel to top so full content is captured
            const previewPanel = document.querySelector('.preview-panel');
            const origScroll = previewPanel ? previewPanel.scrollTop : 0;
            if (previewPanel) previewPanel.scrollTop = 0;

            // Use html2canvas to snapshot the live, rendered resume
            const canvas = await html2canvas(resumeEl, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff',
                scrollX: 0,
                scrollY: -window.scrollY,
                windowWidth: resumeEl.scrollWidth,
                windowHeight: resumeEl.scrollHeight
            });

            if (previewPanel) previewPanel.scrollTop = origScroll;

            console.log('[CV Export v5] Canvas size:', canvas.width, 'x', canvas.height);

            // Create PDF from the canvas
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

            const pdfW = pdf.internal.pageSize.getWidth();
            const pdfH = pdf.internal.pageSize.getHeight();
            const imgW = pdfW - 20; // leave 10mm margin each side
            const imgH = (canvas.height / canvas.width) * imgW;

            let yPos = 10;
            let remainH = imgH;
            let srcY = 0;

            // Multi-page support: add image slices if content is taller than one page
            while (remainH > 0) {
                const pageH = Math.min(remainH, pdfH - 20);
                const sliceFraction = pageH / imgH;
                const sliceH = canvas.height * sliceFraction;

                // Create a slice canvas
                const sliceCanvas = document.createElement('canvas');
                sliceCanvas.width = canvas.width;
                sliceCanvas.height = sliceH;
                const ctx = sliceCanvas.getContext('2d');
                ctx.drawImage(canvas, 0, srcY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
                const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.95);

                if (srcY > 0) { pdf.addPage(); yPos = 10; }
                pdf.addImage(sliceData, 'JPEG', 10, yPos, imgW, pageH);

                srcY += sliceH;
                remainH -= pageH;
            }

            // Get PDF as blob and trigger named download
            const pdfBlob = pdf.output('blob');
            console.log('[CV Export v5] PDF blob size:', pdfBlob.size, 'bytes');
            triggerDownload(pdfBlob, filename);

        } catch (err) {
            console.error('[CV Export v5] Error:', err);
            alert('PDF generation failed: ' + err.message);
        } finally {
            btn.innerHTML = oText;
            btn.disabled = false;
        }
    });

    // ─── DOC Export — builds content from live form data ──────────────────────
    document.getElementById('download-doc-btn').addEventListener('click', async function() {
        const btn = this;
        const oText = btn.innerHTML;
        btn.innerHTML = '<i class="bi bi-hourglass-split me-1"></i> Generating...';
        btn.disabled = true;

        try {
            const rawName = (document.getElementById('inp-name').value || '').trim();
            const safeName = rawName
                ? rawName.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_')
                : 'Resume';
            const filename = safeName + '_Resume.doc';

            console.log('[CV Export v5] DOC filename:', filename);

            // Collect all live form data directly
            const name     = document.getElementById('inp-name').value.trim()     || '';
            const title    = document.getElementById('inp-title').value.trim()    || '';
            const email    = document.getElementById('inp-email').value.trim()    || '';
            const phone    = document.getElementById('inp-phone').value.trim()    || '';
            const location = document.getElementById('inp-location').value.trim() || '';
            const summary  = document.getElementById('inp-summary').value.trim()  || '';
            const linkedin = document.getElementById('inp-linkedin').value.trim() || '';
            const github   = document.getElementById('inp-github').value.trim()   || '';
            const portfolio= document.getElementById('inp-portfolio').value.trim()|| '';

            const expHtml = (state.experience || []).filter(x => x.title || x.company).map(x => `
                <div style="margin-bottom:12pt;">
                    <span style="font-weight:bold;font-size:11pt;">${x.title||''}</span>
                    <span style="float:right;font-size:10pt;color:#666;">${x.duration||''}</span><br>
                    <em style="color:#555;">${x.company||''}</em><br>
                    <span style="font-size:10pt;">${x.desc||''}</span>
                </div>`).join('');

            const eduHtml = (state.education || []).filter(x => x.degree || x.uni).map(x => `
                <div style="margin-bottom:10pt;">
                    <span style="font-weight:bold;">${x.degree||''}</span>
                    <span style="float:right;font-size:10pt;color:#666;">${x.year||''}</span><br>
                    <em style="color:#555;">${x.uni||''}</em>${x.gpa ? ` &bull; ${x.gpa}` : ''}
                </div>`).join('');

            const projHtml = (state.projects || []).filter(x => x.name).map(x => `
                <div style="margin-bottom:10pt;">
                    <span style="font-weight:bold;">${x.name||''}</span>
                    <span style="float:right;font-size:10pt;color:#666;">${x.tech||''}</span><br>
                    <span style="font-size:10pt;">${x.desc||''}</span>
                </div>`).join('');

            const certsHtml = (state.certs || []).filter(c => c.name).map(c =>
                `<li>${c.name}${c.org ? ` — ${c.org}` : ''}${c.year ? `, ${c.year}` : ''}</li>`).join('');

            const langsHtml = (state.langs || []).filter(l => l.name).map(l =>
                `<li>${l.name}${l.level ? `: ${l.level}` : ''}</li>`).join('');

            const skillsHtml = (skills || []).map(s => `<li>${s}</li>`).join('');
            const interestsHtml = (interests || []).map(i => `<li>${i}</li>`).join('');

            const sectionStyle = `font-size:13pt;font-weight:bold;border-bottom:1px solid #ddd;color:#4F46E5;text-transform:uppercase;margin-top:18pt;padding-bottom:4pt;margin-bottom:10pt;display:block;`;

            const htmlContent = `
                <html xmlns:o='urn:schemas-microsoft-com:office:office'
                      xmlns:w='urn:schemas-microsoft-com:office:word'
                      xmlns='http://www.w3.org/TR/REC-html40'>
                <head>
                    <meta charset='utf-8'>
                    <style>
                        body { font-family: Arial, Helvetica, sans-serif; margin: 40pt; background: #fff; color: #000; font-size: 10pt; }
                        h1 { font-size: 28pt; font-weight: bold; margin: 0 0 4pt 0; color: #000; }
                        h2 { font-size: 14pt; color: #4F46E5; margin: 0 0 8pt 0; }
                        ul { padding-left: 18pt; margin: 0; }
                        li { margin-bottom: 3pt; }
                    </style>
                </head>
                <body>
                    <div style="border-bottom: 2px solid #4F46E5; padding-bottom: 16pt; margin-bottom: 20pt;">
                        <h1>${name}</h1>
                        <h2>${title}</h2>
                        <div style="font-size:10pt;color:#444;">
                            ${email ? `&#9993; ${email}` : ''} ${phone ? `&nbsp;&nbsp;&#9743; ${phone}` : ''} ${location ? `&nbsp;&nbsp;&#128205; ${location}` : ''}
                        </div>
                        ${(linkedin||github||portfolio) ? `<div style="font-size:9pt;color:#555;margin-top:4pt;">${linkedin?'LinkedIn: '+linkedin:''}${github?' | GitHub: '+github:''}${portfolio?' | Portfolio: '+portfolio:''}</div>` : ''}
                    </div>
                    ${summary ? `<div style="${sectionStyle}">Profile</div><p style="font-size:10pt;">${summary}</p>` : ''}
                    ${expHtml ? `<div style="${sectionStyle}">Work Experience</div>${expHtml}` : ''}
                    ${eduHtml ? `<div style="${sectionStyle}">Education</div>${eduHtml}` : ''}
                    ${projHtml ? `<div style="${sectionStyle}">Projects</div>${projHtml}` : ''}
                    ${skillsHtml ? `<div style="${sectionStyle}">Skills</div><ul>${skillsHtml}</ul>` : ''}
                    ${certsHtml ? `<div style="${sectionStyle}">Certifications</div><ul>${certsHtml}</ul>` : ''}
                    ${langsHtml ? `<div style="${sectionStyle}">Languages</div><ul>${langsHtml}</ul>` : ''}
                    ${interestsHtml ? `<div style="${sectionStyle}">Interests</div><ul>${interestsHtml}</ul>` : ''}
                </body>
                </html>`;

            const docBlob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
            console.log('[CV Export v5] DOC blob size:', docBlob.size, 'bytes');
            triggerDownload(docBlob, filename);

        } catch (err) {
            console.error('[CV Export v5] DOC Error:', err);
            alert('Word document generation failed: ' + err.message);
        } finally {
            btn.innerHTML = oText;
            btn.disabled = false;
        }
    });

});
