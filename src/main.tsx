import React, { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";

import "./i18n.tsx";

import "@/styles/global.scss";

import { App } from "./App.tsx";
import {
  GlobalError,
  Home,
  Loading,
  NotFound,
  Project,
  Projects,
} from "@/pages";

// === АДМИНКА: ленивая загрузка ===
// Vite выносит импортированный модуль в отдельный чанк, который
// скачивается только при первом переходе на админ-маршруты.
// Публичный бандл от админ-кода полностью избавлен.
const AdminLayout = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.AdminLayout })),
);
const AdminLoginPage = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboard = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.AdminDashboard })),
);
const AdminProjects = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.AdminProjects })),
);
const AdminSkills = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.AdminSkills })),
);
const AdminContacts = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.AdminContacts })),
);
const AdminLogs = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.AdminLogs })),
);
const ProtectedRoute = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.ProtectedRoute })),
);

// Обёртка для ленивых компонентов: единый fallback на все чанки
const Lazy = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<Loading />}>{children}</Suspense>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Suspense fallback={<Loading />}>
        <App />
      </Suspense>
    ),
    errorElement: <GlobalError />, // TODO: накинуть стили
    children: [
      { index: true, element: <Home /> },
      { path: "projects", element: <Projects /> },
      { path: "project/:id", element: <Project /> },
      // Явный маршрут для программной навигации на 404
      // (из Project.tsx при несуществующем slug)
      { path: "404", element: <NotFound /> },
      { path: "*", element: <NotFound /> },
    ],
  },

  {
    path: "/admin/login",
    errorElement: <GlobalError />,
    element: (
      <Lazy>
        <AdminLoginPage />
      </Lazy>
    ),
  },
  {
    element: (
      <Lazy>
        <ProtectedRoute />
      </Lazy>
    ),
    errorElement: <GlobalError />,
    children: [
      {
        path: "/admin",
        errorElement: <GlobalError />,
        element: (
          <Lazy>
            <AdminLayout />
          </Lazy>
        ),
        children: [
          {
            index: true,
            element: (
              <Lazy>
                <AdminDashboard />
              </Lazy>
            ),
          },
          {
            path: "projects",
            element: (
              <Lazy>
                <AdminProjects />
              </Lazy>
            ),
          },
          {
            path: "skills",
            element: (
              <Lazy>
                <AdminSkills />
              </Lazy>
            ),
          },
          {
            path: "contacts",
            element: (
              <Lazy>
                <AdminContacts />
              </Lazy>
            ),
          },
          {
            path: "logs",
            element: (
              <Lazy>
                <AdminLogs />
              </Lazy>
            ),
          },
          // Неизвестные админ-пути — на дашборд, а не пустой сайдбар
          { path: "*", element: <Navigate to="/admin" replace /> },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
