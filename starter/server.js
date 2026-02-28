const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// Predefined paths for HTML files in the public folder
const paths = {
    "404": path.join(PUBLIC_DIR, "404.html"),
    "500": path.join(PUBLIC_DIR, "500.html"),
    "index": path.join(PUBLIC_DIR, "index.html"),
    "contact": path.join(PUBLIC_DIR, "contact.html"),
    "about": path.join(PUBLIC_DIR, "about.html")
};

// MIME types for different file extensions
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json'
};

// Create HTTP server
const server = http.createServer((req, res) => {
    console.log(`${req.method} ${req.url}`);

    try {
        // Handle API endpoint for current date and time
        if (req.url === '/api/time' && req.method === 'GET') {
            const currentDateTime = new Date().toISOString();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                datetime: currentDateTime,
                timestamp: Date.now()
            }));
            return;
        }
        
        let filePath;
        // Handle routes for HTML pages
        if (req.url === '/') {
            filePath = paths["index"];
        }
        else if (req.url === '/about') {
            filePath = paths["about"];
        }
        else if (req.url === '/contact') {  
            filePath = paths["contact"];
        }
        // Handle requests for CSS files from /styles/ folder       
        else if (req.url.startsWith('/styles/')) {
            filePath = path.join(PUBLIC_DIR, req.url);
            
            // Prevent path traversal attacks (../ in URL)
            const normalizedPath = path.normalize(filePath);
            if (!normalizedPath.startsWith(PUBLIC_DIR)) {
                handle404(res);
                return;
            }
            filePath = normalizedPath;
        }
        else {
            // No route matched -> 404
            handle404(res);
            return;
        }
        
        // Get the file extension (e.g., '.html', '.css')
        const extname = path.extname(filePath);
        
        // Get the content type from MIME_TYPES object
        const contentType = MIME_TYPES[extname] || 'text/html';

        // Read the file
        fs.readFile(filePath, (err, content) => {
            if (err) {
                if (err.code === 'ENOENT') {
                    // File not found
                    handle404(res);
                } else {
                    // Server error
                    handleServerError(res, err);
                }
                return;
            } else {
                // sending the succcess code and file content to client
                res.writeHead(200, { 'Content-Type': contentType });
                res.end(content, 'utf-8');
                return;
            }
        });

    } catch (error) {
        // Catch any unexpected errors
        handleServerError(res, error);
    }
});

// Function to handle 404 errors (Page Not Found)
function handle404(res) {
    const notFoundPath = paths["404"];
    // Try to read and serve the 404.html file
    fs.readFile(notFoundPath, (err, content) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 - Page Not Found!');
        } else {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end(content, 'utf-8');
        }
    });
}

// Function to handle 500 errors (Server Error)
function handleServerError(res, error) {
    // Log the error details to the console for debugging
    console.error('Server Error:', error);

    const serverErrorPath = paths["500"];
    
    // Try to read and serve the 500.html file
    fs.readFile(serverErrorPath, (err, content) => {
        if (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('500 - Internal Server Error');
        } else {
            res.writeHead(500, { 'Content-Type': 'text/html' });
            res.end(content, 'utf-8');
        }
    });
}

// Start listening for requests on PORT 3000
server.listen(PORT, () => {
    // Log a message to the console when the server starts successfully
    console.log(`The server is now running at http://localhost:${PORT}`);
    console.log('Available routes:');
    // Log the available routes based on the paths object
    for (const route in paths) {
        console.log(`  GET /${route === "index" ? "" : route} -> ${paths[route]}`);
    }

});
