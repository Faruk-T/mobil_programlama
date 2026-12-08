import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function collectSrcFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSrcFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function offlineIconifySubsetPlugin(): Plugin {
  const virtualModuleId = 'virtual:offline-icons';
  const resolvedVirtualModuleId = '\0' + virtualModuleId;

  return {
    name: 'offline-iconify-subset',
    resolveId(id) {
      if (id === virtualModuleId) return resolvedVirtualModuleId;
      return null;
    },
    load(id) {
      if (id !== resolvedVirtualModuleId) return null;

      const srcDir = path.resolve(process.cwd(), 'src');
      const files = collectSrcFiles(srcDir);
      const usedLucide = new Set<string>(['sparkles', 'wifi', 'qr-code']);
      const usedFluent = new Set<string>();

      const iconRegex = /\b(lucide|fluent-color):([a-z0-9-]+)/g;
      for (const file of files) {
        this.addWatchFile(file);
        const content = fs.readFileSync(file, 'utf8');
        let match: RegExpExecArray | null;
        while ((match = iconRegex.exec(content)) !== null) {
          if (match[1] === 'lucide') usedLucide.add(match[2]);
          if (match[1] === 'fluent-color') usedFluent.add(match[2]);
        }
      }

      const lucideJson = JSON.parse(
        fs.readFileSync(
          path.resolve(process.cwd(), 'node_modules/@iconify-json/lucide/icons.json'),
          'utf8',
        ),
      );
      const fluentJson = JSON.parse(
        fs.readFileSync(
          path.resolve(
            process.cwd(),
            'node_modules/@iconify-json/fluent-color/icons.json',
          ),
          'utf8',
        ),
      );

      const pickIcons = (
        source: {
          prefix: string;
          width?: number;
          height?: number;
          icons: Record<string, unknown>;
        },
        wanted: Set<string>,
      ) => {
        const icons: Record<string, unknown> = {};
        for (const name of wanted) {
          if (source.icons[name]) {
            icons[name] = source.icons[name];
          }
        }
        return {
          prefix: source.prefix,
          width: source.width ?? 24,
          height: source.height ?? 24,
          icons,
        };
      };

      const lucideSubset = pickIcons(lucideJson, usedLucide);
      const fluentSubset = pickIcons(fluentJson, usedFluent);

      return `export const lucideSubset = ${JSON.stringify(lucideSubset)};\nexport const fluentSubset = ${JSON.stringify(fluentSubset)};\n`;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [offlineIconifySubsetPlugin(), react(), tailwindcss()],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
