/*! © 2026 Million Fitness Assistant (@set_tracker_bot). All rights reserved. Copying or using Million materials, code or logos for commercial purposes without written permission is prohibited. Copying, decompiling, modifying or redistributing this code is prohibited. */
(function () {
  "use strict";
  var cr = location.hostname;
  if (!(cr === "million-tracker.github.io" || /^million[a-z0-9-]*\.pages\.dev$/.test(cr)))
    throw (
      (document.documentElement.innerHTML =
        '<body style="background:#0E1013;color:#F2F3F6;font:600 18px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center;padding:24px;box-sizing:border-box">Million працює лише в Telegram:<br>@set_tracker_bot</body>'),
      new Error("host")
    );
  (function () {
    /* @include app/core/account.js */
  })();
  ((function () {
    /* @include app/home/splash.js */
  })(),
    (function () {
      /* @include app/core/errors.js */
      /* @include app/i18n/dict-base.js */
      /* @include app/i18n/dict-main.js */
      /* @include app/i18n/dict-more.js */
      /* @include app/core/storage.js */
      /* @include app/core/format.js */
      /* @include app/core/load-save.js */
      /* @include app/core/phone-first.js */
      /* @include app/core/merge.js */
      /* @include app/core/data-check.js */
      /* @include app/core/broken.js */
      /* @include app/home/home.js */
      /* @include app/progress/odometer.js */
      /* @include app/home/footer.js */
      /* @include app/workout/sets.js */
      /* @include app/progress/charts.js */
      /* @include app/progress/fix-sets.js */
      /* @include app/workout/set-rows.js */
      /* @include app/coach/client-ids.js */
      /* @include app/coach/clients.js */
      /* @include app/coach/links-report.js */
      /* @include app/coach/plan-inbox.js */
      /* @include app/coach/program-journal.js */
      /* @include app/coach/restore-sent.js */
      /* @include app/coach/restore-cards.js */
      /* @include app/coach/plan-base.js */
      /* @include app/coach/plan-accept.js */
      /* @include app/coach/booking.js */
      /* @include app/coach/coach-link.js */
      /* @include app/home/settings.js */
      /* @include app/nutrition/products.js */
      /* @include app/core/tariff.js */
      /* @include app/nutrition/diary.js */
      /* @include app/generator/exercises.js */
      /* @include app/generator/program.js */
      /* @include app/generator/screen.js */
      /* @include app/generator/exercise-picker.js */
      /* @include app/coach/access.js */
      /* @include app/workout/reminders.js */
      /* @include app/coach/cases.js */
      /* @include app/progress/meta-analysis.js */
      /* @include app/home/launch.js */
      /* @include app/nutrition/menu.js */

      /* @include app/nutrition/weight-hint.js */
      /* @include app/coach/catalog.js */
      /* @include app/progress/measurements.js */
      /* @include app/coach/wellbeing.js */
      /* @include app/progress/measure-help.js */
      /* @include app/biomech/actions.js */
      /* @include app/biomech/screen.js */
      /* @include app/home/calendar.js */
      /* @include app/home/hints.js */
      /* @include app/workout/name-fields.js */
      /* @include app/home/start-tips.js */
      /* @include app/home/onb-chat.js */
      /* @include app/workout/active.js */
      /* @include app/home/render.js */
      /* @include app/workout/keyboard.js */
      /* @include app/core/sheets.js */
      /* @include app/workout/lock-screen.js */
      /* @include app/workout/drag.js */
      /* @include app/coach/plan-editor.js */
      /* @include app/core/actions.js */
      /* @include app/labs/data.js */
      /* @include app/labs/screens.js */
      /* @include app/labs/markers.js */
      /* @include app/labs/advice.js */
      /* @include app/labs/upload.js */
      /* @include app/core/actions-more.js */
      /* @include app/core/start.js */
    })());
})();
