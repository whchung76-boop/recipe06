document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const fileListContainer = document.getElementById('fileListContainer');
    const fileList = document.getElementById('fileList');
    const fileItemTemplate = document.getElementById('fileItemTemplate');
    const browseBtn = document.getElementById('browseBtn');

    // Make button trigger file input
    browseBtn.addEventListener('click', (e) => {
        // Prevent default to avoid any bubbling issues
        e.preventDefault();
        // Since input is absolute positioned over the whole zone, 
        // clicking the button might inherently click the input. 
        // But let's trigger it just in case if clicked via keyboard or outside normal flow
        fileInput.click();
    });

    // Drag and drop events
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });

    function highlight(e) {
        dropZone.classList.add('dragover');
    }

    function unhighlight(e) {
        dropZone.classList.remove('dragover');
    }

    // Handle dropped files
    dropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }

    // Handle input change (browse)
    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
        // Reset input value so same files can be re-selected if needed
        this.value = null;
    });

    function handleFiles(files) {
        const validExtensions = ['.pdf', '.ppt', '.pptx', '.doc', '.docx', '.hwp'];
        const validFiles = Array.from(files).filter(file => {
            const ext = getExtension(file.name);
            return validExtensions.includes(ext.toLowerCase());
        });

        if (validFiles.length > 0) {
            fileListContainer.classList.add('active');
            validFiles.forEach(processFile);
        } else if (files.length > 0) {
            alert('지원하지 않는 파일 형식입니다. PDF, PPT, DOC, HWP 파일만 업로드 가능합니다.');
        }
    }

    function getExtension(filename) {
        const parts = filename.split('.');
        return parts.length > 1 ? '.' + parts.pop() : '';
    }

    function getFileIcon(ext) {
        ext = ext.toLowerCase();
        if (ext === '.pdf') return '<i class="fa-solid fa-file-pdf" style="color: #ef4444;"></i>';
        if (ext === '.ppt' || ext === '.pptx') return '<i class="fa-solid fa-file-powerpoint" style="color: #f97316;"></i>';
        if (ext === '.doc' || ext === '.docx') return '<i class="fa-solid fa-file-word" style="color: #3b82f6;"></i>';
        if (ext === '.hwp') return '<i class="fa-solid fa-file-lines" style="color: #10b981;"></i>';
        return '<i class="fa-solid fa-file"></i>';
    }

    function processFile(file) {
        // Clone template
        const clone = fileItemTemplate.content.cloneNode(true);
        const li = clone.querySelector('li');
        
        // Output file data
        const ext = getExtension(file.name);
        const iconContainer = li.querySelector('.file-icon');
        iconContainer.innerHTML = getFileIcon(ext);
        
        li.querySelector('.file-name').textContent = file.name;
        const statusText = li.querySelector('.file-status');
        const progressBar = li.querySelector('.progress-bar');
        const downloadBtn = li.querySelector('.btn-download');

        statusText.textContent = '압축 준비 중...';
        
        // Append to list
        fileList.prepend(li);

        // Simulate compression progress
        simulateCompression(file, progressBar, statusText, downloadBtn);
    }

    function simulateCompression(file, progressBar, statusText, downloadBtn) {
        let progress = 0;
        // Random total time between 2 to 5 seconds
        const totalDuration = Math.random() * 3000 + 2000;
        const updateInterval = 50; 
        const steps = totalDuration / updateInterval;
        const increment = 100 / steps;

        statusText.textContent = '용량 최적화 중... 0%';

        const timer = setInterval(() => {
            progress += increment + (Math.random() * 2 - 1); // add slight randomness
            if (progress >= 100) {
                progress = 100;
                clearInterval(timer);
                finishCompression(file, progressBar, statusText, downloadBtn);
            }
            
            progressBar.style.width = Math.min(progress, 100) + '%';
            if(progress < 100) {
                statusText.textContent = `용량 최적화 중... ${Math.floor(progress)}%`;
            }
        }, updateInterval);
    }

    function finishCompression(file, progressBar, statusText, downloadBtn) {
        progressBar.style.width = '100%';
        progressBar.classList.add('success');
        statusText.textContent = '압축 완료';
        statusText.style.color = 'var(--success-color)';
        
        downloadBtn.classList.remove('disabled');
        downloadBtn.removeAttribute('disabled');
        
        // Setup download link
        // Mocking the compression by just serving the original file back
        // but changing the downloaded filename
        const objectUrl = URL.createObjectURL(file);
        
        downloadBtn.addEventListener('click', () => {
            const a = document.createElement('a');
            a.href = objectUrl;
            // Prepend "compressed_" to the original file name
            a.download = `compressed_${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            // Note: In a real app we might want to revokeObjectURL, 
            // but keeping it allows multiple downloads.
        });
    }
});
