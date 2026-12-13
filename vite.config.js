   import { defineConfig } from 'vite'
   import react from '@vitejs/plugin-react'

   export default defineConfig({
     plugins: [react()],
     base: '/HomeTab/', // 👈 ADD THIS LINE (Use your exact GitHub repo name)
   })