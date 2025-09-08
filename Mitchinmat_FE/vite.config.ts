import * as path from "path";

import react from "@vitejs/plugin-react";
import mkcert from 'vite-plugin-mkcert';

import { defineConfig } from "vite";
import svgrPlugin from "vite-plugin-svgr";

export default defineConfig({
	server: {
		https: true,
		port: 3000,
	},
	plugins: [react(), svgrPlugin(), mkcert({ certFileName: './localhost.pem', keyFileName: './localhost-key.pem'})],
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	define: {
		'process.env': {}
	}
});