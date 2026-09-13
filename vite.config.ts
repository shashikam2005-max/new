import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {defineConfig, Plugin} from 'vite';

function videoUploadServerPlugin(): Plugin {
  return {
    name: 'video-upload-server-plugin',
    configureServer(server) {
      server.middlewares.use('/api/upload-video', (req, res) => {
        if (req.method === 'POST') {
          const publicDir = path.resolve(process.cwd(), 'public');
          if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
          }
          const targetPath = path.join(publicDir, 'Stylecue_video.mp4');
          const writeStream = fs.createWriteStream(targetPath);

          req.pipe(writeStream);

          writeStream.on('finish', () => {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, url: '/Stylecue_video.mp4' }));
          });

          writeStream.on('error', (err) => {
            console.error('Error writing video file:', err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message }));
          });
        } else {
          res.statusCode = 405;
          res.end();
        }
      });

      server.middlewares.use('/api/delete-video', (req, res) => {
        if (req.method === 'POST') {
          const targetPath = path.resolve(process.cwd(), 'public', 'Stylecue_video.mp4');
          if (fs.existsSync(targetPath)) {
            try {
              fs.unlinkSync(targetPath);
            } catch (err) {
              console.error('Error deleting video file:', err);
            }
          }
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true }));
        } else {
          res.statusCode = 405;
          res.end();
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), videoUploadServerPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
