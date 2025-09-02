// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Theme Toggle
    const themeToggle = document.querySelector('.theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const body = document.body;

    const themes = ['default', 'dark-theme', 'gradient-theme'];
    let currentThemeIndex = 0;

    themeToggle.addEventListener('click', () => {
        currentThemeIndex = (currentThemeIndex + 1) % themes.length;
        body.className = themes[currentThemeIndex];
        
        // Update icon based on theme
        if (themes[currentThemeIndex] === 'dark-theme') {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        } else if (themes[currentThemeIndex] === 'gradient-theme') {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-palette');
        } else {
            themeIcon.classList.remove('fa-palette', 'fa-sun');
            themeIcon.classList.add('fa-moon');
        }
    });

    // Custom cursor
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = `${e.pageX}px`;
        cursor.style.top = `${e.pageY}px`;
        cursorFollower.style.left = `${e.pageX}px`;
        cursorFollower.style.top = `${e.pageY}px`;
    });

    document.addEventListener('mouseenter', () => {
        cursor.style.opacity = '1';
        cursorFollower.style.opacity = '1';
    });

    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
        cursorFollower.style.opacity = '0';
    });

    // Hover effect for buttons and links
    const interactiveElements = document.querySelectorAll('a, button, .theme-toggle, .menu-bar');
    
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', () => {
            cursorFollower.style.transform = 'translate(-50%, -50%) scale(1.5)';
            cursor.style.opacity = '0';
        });
        
        element.addEventListener('mouseleave', () => {
            cursorFollower.style.transform = 'translate(-50%, -50%) scale(1)';
            cursor.style.opacity = '1';
        });
    });

    // Scroll-to-top button
    const scrollToTopButton = document.getElementById('scroll-to-top');

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            scrollToTopButton.style.display = 'flex';
        } else {
            scrollToTopButton.style.display = 'none';
        }
    });

    scrollToTopButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Mobile menu toggle
    const menuBar = document.querySelector('.menu-bar');
    const navLinks = document.querySelector('.nav-links');
    
    menuBar.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // CTA buttons - scroll to how-to section
    const ctaButtons = document.querySelectorAll('.cta-button');
    const howToSection = document.querySelector('.how-to-section');
    
    ctaButtons.forEach(button => {
        button.addEventListener('click', () => {
            howToSection.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // Loading screen
    const loadingScreen = document.querySelector('.loading-screen');
    
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
        }, 1000);
    });

    // Add animation on scroll
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.feature-section, .example-item, .step-item, .cta-section');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;
            
            if (elementPosition < screenPosition) {
                element.classList.add('animate');
            }
        });
    };
    
    // Add CSS for animations
    const style = document.createElement('style');
    style.innerHTML = `
        .feature-section, .example-item, .step-item, .cta-section {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }
        
        .feature-section.animate, .example-item.animate, .step-item.animate, .cta-section.animate {
            opacity: 1;
            transform: translateY(0);
        }
        
        .example-item {
            transition-delay: calc(0.1s * var(--i, 0));
        }
    `;
    document.head.appendChild(style);
    
    // Set delay for example items
    const exampleItems = document.querySelectorAll('.example-item');
    exampleItems.forEach((item, index) => {
        item.style.setProperty('--i', index);
    });
    
    window.addEventListener('scroll', animateOnScroll);
    
    // Trigger once on load
    setTimeout(animateOnScroll, 500);


    document.getElementById('tryOnForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const loadingScreen = document.getElementById('loadingScreen');
    const resultContainer = document.getElementById('resultPreview');
    const timerElement = document.getElementById('timer');
    const downloadBtn = document.getElementById('downloadBtn');

    // Show loading screen and timer
    loadingScreen.style.display = 'flex';
    timerElement.style.display = 'block';

    // Timer logic
    let startTime = Date.now();
    let timerInterval = setInterval(() => {
        const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(1); // Time in seconds with 1 decimal
        timerElement.textContent = `${elapsedTime}s/61.1s`;
    }, 100); // Update every 100ms

    const formData = new FormData(this);

    fetch('/process', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        clearInterval(timerInterval); // Stop the timer
        loadingScreen.style.display = 'none';
        timerElement.style.display = 'none'; // Hide the timer

        // Display the result image
        resultContainer.style.backgroundImage = `url(${data.image.url})`;
        resultContainer.style.backgroundSize = 'cover';
        resultContainer.style.backgroundPosition = 'center';
        resultContainer.querySelector('.samtext').style.display = 'none';

        // Show the download button
        downloadBtn.style.display = 'block';
    })
    .catch(error => {
        clearInterval(timerInterval); // Stop the timer
        loadingScreen.style.display = 'none';
        timerElement.style.display = 'none'; // Hide the timer
        console.error('Error:', error);
    });
});

// Download functionality
document.getElementById('downloadBtn').addEventListener('click', function() {
    const resultContainer = document.getElementById('resultPreview');
    const imageUrl = resultContainer.style.backgroundImage.slice(4, -1).replace(/["']/g, "");

    if (imageUrl) {
        fetch(imageUrl)
            .then(response => response.blob())
            .then(blob => {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = 'virtual-try-on-result.png'; // Customize the filename here
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            })
            .catch(error => console.error('Error downloading image:', error));
    } else {
        alert('No image available to download.');
    }
});

function toggleTheme() {
            document.body.classList.toggle('dark-theme');
            const themeIcon = document.querySelector('.theme-toggle i');
            if (document.body.classList.contains('dark-theme')) {
                themeIcon.classList.remove('fa-moon');
                themeIcon.classList.add('fa-sun');
            } else {
                themeIcon.classList.remove('fa-sun');
                themeIcon.classList.add('fa-moon');
            }
        }
    
        // Image Preview
        function readURL(input, previewContainer, textElement, iconElement) {
            if (input.files && input.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const container = document.getElementById(previewContainer);
                    container.style.backgroundImage = `url(${e.target.result})`;
                    container.style.backgroundSize = 'cover';
                    container.style.backgroundPosition = 'center';
                    if (textElement) textElement.style.display = 'none';
                    if (iconElement) iconElement.style.display = 'none'; // Hide the icon
                };
                reader.readAsDataURL(input.files[0]);
            }
        }
    
        document.getElementById("personUpload").addEventListener("change", function() {
            readURL(this, "personPreview", document.querySelector('.person-image .samtext'), document.getElementById('personIcon'));
        });
    
        document.getElementById("clothUpload").addEventListener("change", function() {
            readURL(this, "clothPreview", document.querySelector('.cloth-image .samtext'), document.getElementById('clothIcon'));
        });
    
        // Form Submission
        document.getElementById('tryOnForm').addEventListener('submit', function(event) {
            event.preventDefault();
    
            const loadingScreen = document.getElementById('loadingScreen');
            const progressBarFill = document.getElementById('progressBarFill');
            const resultContainer = document.getElementById('resultPreview');
            const maskContainer = document.getElementById('maskPreview');
    
            // Show loading screen
            loadingScreen.style.display = 'flex';
    
            // Reset progress bar
            progressBarFill.style.width = '0%';
    
            // Simulate progress bar filling over 30 seconds
            let width = 0;
            const interval = setInterval(() => {
                if (width >= 100
                ) {
                    clearInterval(interval);
                    progressBarFill.style.display = 'none';
                    
                } else {
                    width += 1;
                    progressBarFill.style.width = `${width}%`;
                }
            }, 300); // 300ms * 100 = 30 seconds
    
            const formData = new FormData(this);
    
            fetch('/process', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                clearInterval(interval); // Stop the progress bar
                loadingScreen.style.display = 'none';
    
                // Display the result image
                resultContainer.style.backgroundImage = `url(${data.image.url})`;
                resultContainer.style.backgroundSize = 'cover';
                resultContainer.style.backgroundPosition = 'center';
                resultContainer.querySelector('.samtext').style.display = 'none';
    
                // Display the mask image
                maskContainer.style.backgroundImage = `url(${data.mask.url})`;
                maskContainer.style.backgroundSize = 'cover';
                maskContainer.style.backgroundPosition = 'center';
                maskContainer.querySelector('.samtext').style.display = 'none';
            })
            .catch(error => {
                clearInterval(interval); // Stop the progress bar
                loadingScreen.style.display = 'none';
                console.error('Error:', error);
            });
        });
    
        // Drag and Drop Feature
        function handleDragOver(event) {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
        }
    
        function handleDrop(event, inputId, previewContainer, textElement, iconElement) {
            event.preventDefault();
            const files = event.dataTransfer.files;
            if (files.length > 0) {
                const input = document.getElementById(inputId);
                input.files = files;
                readURL(input, previewContainer, textElement, iconElement);
            }
        }
    
        const personContainer = document.getElementById('personPreview');
        const clothContainer = document.getElementById('clothPreview');
    
        personContainer.addEventListener('dragover', handleDragOver);
        personContainer.addEventListener('drop', (event) => handleDrop(event, 'personUpload', 'personPreview', document.querySelector('.person-image .samtext'), document.getElementById('personIcon')));
    
        clothContainer.addEventListener('dragover', handleDragOver);
        clothContainer.addEventListener('drop', (event) => handleDrop(event, 'clothUpload', 'clothPreview', document.querySelector('.cloth-image .samtext'), document.getElementById('clothIcon')));
    
async function loadTryOnImage() {
    const tryOnImage = localStorage.getItem('tryOnImage');
    if (tryOnImage) {
        const clothContainer = document.getElementById('clothPreview');
        const clothText = document.querySelector('.cloth-image .samtext');
        const clothIcon = document.getElementById('clothIcon');

        // Set the background image of the cloth container
        clothContainer.style.backgroundImage = `url(${tryOnImage})`;
        clothContainer.style.backgroundSize = 'cover';
        clothContainer.style.backgroundPosition = 'center';

        // Hide the text and icon
        if (clothText) clothText.style.display = 'none';
        if (clothIcon) clothIcon.style.display = 'none';

        // Convert the image URL to a File object
        const response = await fetch(tryOnImage);
        const blob = await response.blob();
        const file = new File([blob], 'try-on-image.jpg', { type: blob.type });

        // Assign the File object to the input
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        const clothUpload = document.getElementById('clothUpload');
        clothUpload.files = dataTransfer.files;

        // Clear the localStorage item after loading the image
        localStorage.removeItem('tryOnImage');
    }
}

// Call the function when the page loads
window.addEventListener('load', loadTryOnImage);
});