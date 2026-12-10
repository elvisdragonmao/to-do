import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { onlineManager } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { registerSW } from "virtual:pwa-register";

import "./features/workspace/services/task-queries.js";
import { RootRouter } from "./layouts/RootRouter.js";
import { initializeTheme } from "./shared/hooks/useTheme.js";
import { persistOptions, queryClient } from "./shared/services/query-client.js";
import "./styles.css";

import { trackLandingPage } from "./analytics.js";

trackLandingPage();

initializeTheme();

onlineManager.setEventListener(setOnline => {
	const update = () => setOnline(navigator.onLine);
	update();
	window.addEventListener("online", update);
	window.addEventListener("offline", update);
	return () => {
		window.removeEventListener("online", update);
		window.removeEventListener("offline", update);
	};
});

registerSW({ immediate: true });

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<PersistQueryClientProvider client={queryClient} persistOptions={persistOptions} onSuccess={() => queryClient.resumePausedMutations()}>
			<BrowserRouter>
				<RootRouter />
			</BrowserRouter>
		</PersistQueryClientProvider>
	</StrictMode>
);
