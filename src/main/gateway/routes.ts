import type { MeetingOf } from '../meetings.js';
import { filePath, uploadPath, uuid } from '../attachments.js';

const conversation = `conversations/${uuid}`;
const webhook = `${conversation}/webhooks/${uuid}`;
const version = '[\\w-]{1,64}';

/** The routes of the Client API that the communication client uses. `test/client-routes.test.ts`
 * runs every request of the installed client through them, and every route of the server's
 * description is either here or in `absentOnPurpose`. */
const routes: Record<string, RegExp> = {
  GET: new RegExp(
    `^/(?:me|devices|users(?:/${uuid}/picture/${version})?|directory|settings|events|presence|sign-in|account(?:/gravatar)?|calls(?:/current|/${uuid})?|channels|conversations|${conversation}(?:/messages|/changes|/threads/${uuid}/replies|/attachments/${uuid}|/previews/${uuid}/image|/webhooks)?|${webhook}/picture/${version})$`,
  ),
  POST: new RegExp(
    `^/(?:devices(?:/codes)?|accounts|invitations/check|guests/(?:link|admissions)|sign-in/email|account/email(?:/confirmation)?|meetings|calls(?:/seen|/${uuid}/(?:ringing|accept|decline|cancel|hang-up|join|join-elsewhere))?|channels(?:/${uuid}/membership)?|conversations|${conversation}/(?:members|messages|attachments|typing|webhooks|huddle)|${webhook}/token|huddles/${uuid}/(?:join|join-elsewhere|end|guest-links))$`,
  ),
  PATCH: new RegExp(
    `^/(?:settings|account|devices/${uuid}|${conversation}(?:/members/${uuid}|/messages/${uuid}|/webhooks/${uuid})?)$`,
  ),
  PUT: new RegExp(
    `^/(?:directory/${uuid}|account/picture|channels/${uuid}/archived|${conversation}/(?:messages/${uuid}/reactions|cleared|read|notifications)|${webhook}/picture)$`,
  ),
  DELETE: new RegExp(
    `^/(?:devices/(?:current|${uuid})|directory/${uuid}|account/(?:email(?:/confirmation)?|picture)|calls|${conversation}(?:/members/${uuid}|/messages/${uuid}|/attachments/${uuid}|/webhooks/${uuid}(?:/picture)?)?|huddles/${uuid}/(?:guest-links|guests))$`,
  ),
};

/** Routes of the server, as its description names them below `/api/v1`, that the window does not
 * reach, each with the reason. A new route of the server fails a test until it is passed above or
 * named here. */
export const absentOnPurpose: Record<string, string> = {
  'GET /devices/current/notifications': 'Push notifications: the app keeps its own event stream.',
  'PUT /devices/current/notifications/{provider}':
    'Push notifications: the app keeps its own event stream.',
  'DELETE /devices/current/notifications/{provider}':
    'Push notifications: the app keeps its own event stream.',
  'POST /calls/{id}/notified': 'Push notifications: the app keeps its own event stream.',
  'GET /devices/current/news': 'Push notifications: the app keeps its own event stream.',
  'POST /calls/{id}/media-credentials':
    'For programs that connect to the media themselves; the app joins in the meeting page.',
  'POST /huddles/{id}/media-credentials':
    'For programs that connect to the media themselves; the app joins in the meeting page.',
};

/** Whether the window may send this request at all. */
export const allowed = (method: string, path: string) => routes[method]?.test(path) === true;

/** What a request is, for its limits: an event stream, a file going up or coming down, or an
 * ordinary request with an answer in JSON. */
export type Kind = 'plain' | 'stream' | 'upload' | 'download';

export const kindOf = (method: string, path: string): Kind =>
  method === 'GET' && path === '/events'
    ? 'stream'
    : method === 'POST' && uploadPath.test(path)
      ? 'upload'
      : method === 'GET' && filePath.test(path)
        ? 'download'
        : 'plain';

/** A request to join the meeting of a call or a huddle on this device: which, and its ID. */
const joinPaths = new RegExp(`^/(calls|huddles)/(${uuid})/join$`);

/** The meeting that a request to join is for, or `null` for any other request. */
export function joinedMeeting(path: string): MeetingOf | null {
  const [, kind, id] = joinPaths.exec(path) ?? [];
  return id === undefined ? null : kind === 'calls' ? { call: id } : { huddle: id };
}

/** Also without a sign-in, and never with the token. */
export const withoutSignIn = /^\/(?:sign-in(?:\/email)?|invitations\/check)$/;
/** Requests that sign in, with a code and a token from here: with a code of a user, or with an
 * invitation that creates the account. */
export const signIns = /^\/(?:devices|accounts)$/;
/** Pictures of users and apps: their content at an address never changes. */
export const shownPicture =
  /^\/(?:users\/[^/]+|conversations\/[^/]+\/webhooks\/[^/]+)\/picture\/[^/]+$/;
/** The picture of a link preview: the server fetched it from the linked site, up to 1 MiB. */
export const previewPicture = new RegExp(`^/${conversation}/previews/${uuid}/image$`);
/** A picture that is sent: the own one, or an app's. */
export const sentPicture = new RegExp(`^/(?:account/picture|${webhook}/picture)$`);
