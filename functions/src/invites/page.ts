import {resolveAppearance} from '../shared/commitment-appearance';
import type {CircleInvitePreview} from '../shared/invite-code';
import {escapeHtml, websitePage} from '../website/page';
import {platformActions, platformInstructions} from '../website/platforms';
export function renderInvitePage({
  description,
  inviteCode,
  preview,
  statusCode,
  title,
}: {
  description: string;
  inviteCode?: string;
  preview?: CircleInvitePreview;
  statusCode: number;
  title: string;
}) {
  const available = statusCode === 200 && preview && inviteCode;
  const appearance = preview
    ? resolveAppearance(preview.category, preview.appearance)
    : undefined;
  const status = preview?.isFull
    ? 'Circle full'
    : preview?.joinMode === 'request_to_join'
    ? 'Approval required'
    : preview?.joinMode === 'invite_only'
    ? 'Invite only'
    : 'Open to join';
  const guidance = preview?.isFull
    ? 'This Circle is full. Existing members can still open it in Hoyst.'
    : preview?.joinMode === 'request_to_join'
    ? 'Request to join in Hoyst. The Circle owner will review your request.'
    : preview?.joinMode === 'invite_only'
    ? 'This link is your invitation. Finish joining your Circle in Hoyst.'
    : 'A shared goal. A little support. Your next step starts here.';
  const cadence =
    preview?.commitmentCadence === 'weekly' && preview.commitmentFrequency
      ? `${preview.commitmentFrequency.tapInsPerWeek} Tap Ins per week`
      : preview?.commitmentCadence === 'monthly' && preview.commitmentFrequency
      ? `${
          preview.commitmentFrequency.opportunitiesPerPeriod ??
          preview.commitmentFrequency.tapInsPerWeek
        } Tap Ins per month`
      : preview?.cadenceLabel || '';
  const detail = preview
    ? `
    <span class="category-label" style="color:${
      appearance!.foreground
    };background:${appearance!.background}">${escapeHtml(
        appearance!.emoji,
      )} ${escapeHtml(preview.category)}</span>
    <h1>${escapeHtml(preview.title)}</h1>
    ${
      preview.commitment.trim().toLowerCase() !==
      preview.title.trim().toLowerCase()
        ? `<p class="invite-description">${escapeHtml(preview.commitment)}</p>`
        : ''
    }
    <div class="invite-meta"><span>${escapeHtml(cadence)}</span><span>${
        preview.memberCount
      } of ${preview.maxSize} members</span><span>${status}</span></div>
    <p class="invite-status">${guidance}</p>`
    : `<p class="eyebrow">Hoyst Circle invitation</p><h1>${escapeHtml(
        title,
      )}</h1><p class="invite-description">${escapeHtml(description)}</p>`;
  return websitePage({
    title,
    description,
    analytics: true,
    content: `
    <main id="main" tabindex="-1" class="invite-main"><section class="invite-panel" aria-label="${
      preview ? 'Circle invitation' : 'Unavailable invitation'
    }">
      <div class="invite-welcome"><img src="/assets/hoy-green.webp" width="384" height="384" alt="Hoy, Hoyst’s friendly green companion"><p class="speech">${
        available ? 'You’re<br>invited.' : 'Another Circle<br>is out there.'
      }</p></div>
      <div class="invite-copy">${detail}<div class="invite-actions">
        ${
          available
            ? `<a class="button open-hoyst-action" data-beta-action="open_app" href="hoyst://join/${escapeHtml(
                inviteCode!,
              )}">Open Hoyst</a><p class="install-note">Already have Hoyst? Open this Circle in the app.</p>`
            : '<a class="text-link" href="/">Learn about Hoyst</a>'
        }
        ${platformActions({install: Boolean(available)})}
        ${platformInstructions({invitation: Boolean(available)})}
        ${
          available
            ? '<p class="install-note">After installing Hoyst on either platform, return to this Circle invitation and tap <strong>Open Hoyst</strong>. Installation does not automatically recover your invitation.</p>'
            : ''
        }
        <p class="install-note">Free beta for iPhone and Android. English. Ages 18+. Available where the respective stores support the beta.<br>Need help? <a href="mailto:development@wavelinkllc.com">Email Hoyst</a> or <a data-beta-action="support" data-channel="instagram" href="https://www.instagram.com/kg.codes/">message @kg.codes</a>.</p>
      </div></div></section></main>`,
  });
}
