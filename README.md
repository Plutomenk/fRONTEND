# Hierarchy Tabs Export Package

## Quick Start

1. **Install dependencies:**

   ```bash
   npm install lucide-react motion
   ```

2. **Install ShadCN components:**

   ```bash
   npx shadcn-ui@latest add button card dialog tabs badge checkbox input label progress scroll-area select separator table
   ```

3. **Copy files to your project:**
   - `components/` -> your project's `/components/` folder
   - `data/` -> your project's `/data/` folder
   - UI components are already in `components/ui/`

4. **Import and use:**

   ```tsx
   import { HierarchicalUserAssignmentScalable } from "./components/HierarchicalUserAssignmentScalable";
   import { HierarchicalUserAssignmentRedesign } from "./components/HierarchicalUserAssignmentRedesign";

   // Use in your component:
   <HierarchicalUserAssignmentScalable project={selectedProject} />
   <HierarchicalUserAssignmentRedesign project={selectedProject} />
   ```

## Documentation

See the `docs/` folder for complete documentation.

## Package Contents

- **2 Main Components:** Hierarchy 2 (Scalable) & Hierarchy 3 (Redesign)
- **3 Data Files:** users.ts, userGroups.ts, sharedData.ts
- **15 UI Components:** All required ShadCN components
- **Complete Documentation**

**Package Version:** 1.0.0
**Created:** October 28, 2025

For detailed instructions, see `docs/README_HIERARCHY_EXPORT.md`
