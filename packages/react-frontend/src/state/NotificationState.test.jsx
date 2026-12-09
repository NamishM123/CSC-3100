import {
  beforeEach,
  afterEach,
  expect,
  test,
  vi
} from "vitest";
import {
  cleanup,
  render,
  screen
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import NotificationState from "./NotificationState.jsx";
import NotificationSettings from "../components/NotificationSettings.jsx";
import {
  notificationPermission,
  requestNotificationPermission,
  showBrowserNotification
} from "../lib/browserNotifications.js";
import {
  syncPush,
  pushAction
} from "../lib/pushNotifications.js";

vi.mock("../lib/browserNotifications.js", () => ({
  notificationPermission: vi.fn(),
  requestNotificationPermission: vi.fn(),
  showBrowserNotification: vi.fn()
}));

vi.mock("../lib/pushNotifications.js", () => ({
  backgroundPushAvailable: true,
  enablePush: vi.fn(),
  syncPush: vi.fn(),
  pushAction: vi.fn(),
  disablePush: vi.fn()
}));

const storageKey = "price-pantry-notifications:test-user";

function settings({ enabled = true, mode = "browser" } = {}) {
  localStorage.setItem(
    storageKey,
    JSON.stringify({ enabled, mode })
  );
  return render(
    <MemoryRouter>
      <NotificationState
        appState={{
          user: { id: "test-user" },
          lists: [],
          items: [],
          alerts: [],
          location: { latitude: 35.27, longitude: -120.66 },
          radiusMi: 5,
          includeMember: true,
          catalog: { products: [], stores: [], prices: [] },
          refreshCatalog: vi.fn().mockResolvedValue(undefined)
        }}>
        <NotificationSettings />
      </NotificationState>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  notificationPermission.mockReturnValue("default");
  requestNotificationPermission.mockImplementation(async () => {
    notificationPermission.mockReturnValue("granted");
  });
  showBrowserNotification.mockResolvedValue(undefined);
  syncPush.mockResolvedValue({ history: [] });
  pushAction.mockResolvedValue({ history: [] });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("a saved opt-in with pending browser permission can send a test", async () => {
  const user = userEvent.setup();
  settings();

  expect(screen.getByRole("switch")).toBeChecked();
  expect(
    screen.getByText(/Browser permission is still needed/)
  ).toBeInTheDocument();
  const button = screen.getByRole("button", {
    name: "Send test notification"
  });
  expect(button).toBeEnabled();
  await user.click(button);

  expect(requestNotificationPermission).toHaveBeenCalledOnce();
  expect(showBrowserNotification).toHaveBeenCalledOnce();
  expect(
    await screen.findByText(/Test notification submitted/)
  ).toBeInTheDocument();
  expect(
    screen.queryByText(/Browser permission is still needed/)
  ).not.toBeInTheDocument();
  expect(button).toBeEnabled();
});

test("blocked permission produces an actionable error and permits retry", async () => {
  const user = userEvent.setup();
  notificationPermission.mockReturnValue("denied");
  requestNotificationPermission.mockRejectedValueOnce(
    new Error(
      "Notifications are blocked. Allow them in your browser's site settings and retry."
    )
  );
  settings();
  const button = screen.getByRole("button", {
    name: "Send test notification"
  });
  await user.click(button);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    /site settings/
  );
  expect(showBrowserNotification).not.toHaveBeenCalled();
  expect(
    screen.queryByText(/Test notification submitted/)
  ).not.toBeInTheDocument();
  expect(button).toBeEnabled();

  await user.click(button);
  expect(
    await screen.findByText(/Test notification submitted/)
  ).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("permission revoked while the tab is open is rechecked on test", async () => {
  const user = userEvent.setup();
  notificationPermission.mockReturnValue("granted");
  settings();
  notificationPermission.mockReturnValue("default");
  requestNotificationPermission.mockRejectedValueOnce(
    new Error("Notification permission was not granted.")
  );
  await user.click(
    screen.getByRole("button", {
      name: "Send test notification"
    })
  );

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Notification permission was not granted."
  );
  expect(showBrowserNotification).not.toHaveBeenCalled();
  expect(
    screen.getByText(/Browser permission is still needed/)
  ).toBeInTheDocument();
});

test("manual checks also recover a saved opt-in with pending permission", async () => {
  const user = userEvent.setup();
  settings();
  await user.click(
    screen.getByRole("button", {
      name: "Check saved items now"
    })
  );

  expect(requestNotificationPermission).toHaveBeenCalledOnce();
  expect(
    await screen.findByText(/Saved items checked/)
  ).toBeInTheDocument();
});

test("background tests request permission before contacting the push server", async () => {
  const user = userEvent.setup();
  settings({ mode: "push" });
  await user.click(
    screen.getByRole("button", {
      name: "Send test notification"
    })
  );

  expect(requestNotificationPermission).toHaveBeenCalledOnce();
  expect(pushAction).toHaveBeenCalledWith("test");
  expect(showBrowserNotification).not.toHaveBeenCalled();
  expect(
    await screen.findByText(/Test notification submitted/)
  ).toBeInTheDocument();
});

test("turning alerts off keeps test and manual checks disabled", () => {
  settings({ enabled: false });
  expect(
    screen.getByRole("button", {
      name: "Send test notification"
    })
  ).toBeDisabled();
  expect(
    screen.getByRole("button", {
      name: "Check saved items now"
    })
  ).toBeDisabled();
  expect(requestNotificationPermission).not.toHaveBeenCalled();
});
