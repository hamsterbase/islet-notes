export const Header = {
  root: 'header.root',
  left: 'header.left',
  back: 'header.back',
  title: 'header.title',
  right: 'header.right',
} as const;

export const BottomTab = {
  root: 'bottom-tab.root',
  diary: 'bottom-tab.diary',
  calendar: 'bottom-tab.calendar',
  settings: 'bottom-tab.settings',
} as const;

export const Calendar = {
  page: 'calendar.page',
  content: 'calendar.content',
  previousMonth: 'calendar.previous-month',
  nextMonth: 'calendar.next-month',
  today: 'calendar.today',
  day: 'calendar.day',
  records: 'calendar.records',
  empty: 'calendar.empty',
  add: 'calendar.add',
  recordItem: 'calendar.record-item',
  recordTime: 'calendar.record-time',
  recordImageButton: 'calendar.record-image-button',
  recordImage: 'calendar.record-image',
  recordLivePhotoBadge: 'calendar.record-live-photo-badge',
  recordAudioButton: 'calendar.record-audio-button',
  recordVideoButton: 'calendar.record-video-button',
  recordVideoThumbnail: 'calendar.record-video-thumbnail',
} as const;

export const DiaryList = {
  page: 'diary-list.page',
  content: 'diary-list.content',
  list: 'diary-list.list',
  sync: 'diary-list.sync',
  addNotebook: 'diary-list.add-notebook',
  notebookItem: 'diary-list.notebook-item',
  notebookName: 'diary-list.notebook-name',
} as const;

export const DiaryCreate = {
  page: 'diary-create.page',
  content: 'diary-create.content',
  nameInput: 'diary-create.name-input',
  duplicateToast: 'diary-create.duplicate-toast',
  save: 'diary-create.save',
} as const;

export const DiarySettings = {
  page: 'diary-settings.page',
  content: 'diary-settings.content',
  name: 'diary-settings.name',
  avatar: 'diary-settings.avatar',
  export: 'diary-settings.export',
  search: 'diary-settings.search',
  chatBackground: 'diary-settings.chat-background',
  chatBackgroundVipDialog: 'diary-settings.chat-background-vip-dialog',
  chatBackgroundVipConfirm: 'diary-settings.chat-background-vip-confirm',
  chatBackgroundVipCancel: 'diary-settings.chat-background-vip-cancel',
  chatBackgroundPage: 'diary-settings.chat-background-page',
  chatBackgroundContent: 'diary-settings.chat-background-content',
  chatBackgroundSelectAlbum: 'diary-settings.chat-background-select-album',
  chatBackgroundClear: 'diary-settings.chat-background-clear',
  deleteNotebook: 'diary-settings.delete-notebook',
  deleteConfirm: 'diary-settings.delete-confirm',
  deleteCancel: 'diary-settings.delete-cancel',
  deleteConfirmAction: 'diary-settings.delete-confirm-action',
} as const;

export const DiaryExport = {
  page: 'diary-export.page',
  content: 'diary-export.content',
  allText: 'diary-export.all-text',
  successToast: 'diary-export.success-toast',
  failureToast: 'diary-export.failure-toast',
} as const;

export const DiaryName = {
  page: 'diary-name.page',
  content: 'diary-name.content',
  nameInput: 'diary-name.name-input',
  duplicateToast: 'diary-name.duplicate-toast',
  save: 'diary-name.save',
} as const;

export const DiaryChat = {
  page: 'diary-chat.page',
  background: 'diary-chat.background',
  list: 'diary-chat.list',
  empty: 'diary-chat.empty',
  row: 'diary-chat.row',
  divider: 'diary-chat.divider',
  textMessage: 'diary-chat.text-message',
  editTextDialog: 'diary-chat.edit-text-dialog',
  editTextInput: 'diary-chat.edit-text-input',
  editTextSave: 'diary-chat.edit-text-save',
  editTextCancel: 'diary-chat.edit-text-cancel',
  editTimeDialog: 'diary-chat.edit-time-dialog',
  editTimeSave: 'diary-chat.edit-time-save',
  editTimeCancel: 'diary-chat.edit-time-cancel',
  editTimeYearWheel: 'diary-chat.edit-time-year-wheel',
  editTimeMonthWheel: 'diary-chat.edit-time-month-wheel',
  editTimeDayWheel: 'diary-chat.edit-time-day-wheel',
  editTimeHourWheel: 'diary-chat.edit-time-hour-wheel',
  editTimeMinuteWheel: 'diary-chat.edit-time-minute-wheel',
  moveEntrySheet: 'diary-chat.move-entry-sheet',
  moveEntrySearch: 'diary-chat.move-entry-search',
  moveEntryList: 'diary-chat.move-entry-list',
  moveEntryOption: 'diary-chat.move-entry-option',
  moveEntryCancel: 'diary-chat.move-entry-cancel',
  imageMessage: 'diary-chat.image-message',
  unknownAttachmentMessage: 'diary-chat.unknown-attachment-message',
  unknownEntryMessage: 'diary-chat.unknown-entry-message',
  imageButton: 'diary-chat.image-button',
  image: 'diary-chat.image',
  livePhotoBadge: 'diary-chat.live-photo-badge',
  imagePreviewOverlay: 'diary-chat.image-preview-overlay',
  imagePreview: 'diary-chat.image-preview',
  settings: 'diary-chat.settings',
  inputWrap: 'diary-chat.input-wrap',
  input: 'diary-chat.input',
  voiceToggle: 'diary-chat.voice-toggle',
  holdToTalk: 'diary-chat.hold-to-talk',
  recordingOverlay: 'diary-chat.recording-overlay',
  recordingCancel: 'diary-chat.recording-cancel',
  more: 'diary-chat.more',
  send: 'diary-chat.send',
  plusPanel: 'diary-chat.plus-panel',
  album: 'diary-chat.album',
  camera: 'diary-chat.camera',
  video: 'diary-chat.video',
  videoPreviewSheet: 'diary-chat.video-preview-sheet',
  videoPreviewMediaFrame: 'diary-chat.video-preview-media-frame',
  videoPreviewPlay: 'diary-chat.video-preview-play',
  videoPreviewConfirm: 'diary-chat.video-preview-confirm',
  videoPreviewCancel: 'diary-chat.video-preview-cancel',
  videoOriginalQuality: 'diary-chat.video-original-quality',
  videoMessage: 'diary-chat.video-message',
  videoButton: 'diary-chat.video-button',
  videoPlayerOverlay: 'diary-chat.video-player-overlay',
  videoPlayerClose: 'diary-chat.video-player-close',
  uploadMessage: 'diary-chat.upload-message',
  uploadImage: 'diary-chat.upload-image',
  uploadLoading: 'diary-chat.upload-loading',
  audioMessage: 'diary-chat.audio-message',
  audioTranscript: 'diary-chat.audio-transcript',
  audioTranscribing: 'diary-chat.audio-transcribing',
  uploadAudioSending: 'diary-chat.upload-audio-sending',
  uploadError: 'diary-chat.upload-error',
  uploadFailureSheet: 'diary-chat.upload-failure-sheet',
  uploadFailureReason: 'diary-chat.upload-failure-reason',
  uploadRetry: 'diary-chat.upload-retry',
  uploadDelete: 'diary-chat.upload-delete',
  uploadDeleteConfirm: 'diary-chat.upload-delete-confirm',
  uploadDeleteConfirmAction: 'diary-chat.upload-delete-confirm-action',
  identityButton: 'diary-chat.identity-button',
  identityTag: 'diary-chat.identity-tag',
  identityTagRemove: 'diary-chat.identity-tag-remove',
  replyTag: 'diary-chat.reply-tag',
  replyTagRemove: 'diary-chat.reply-tag-remove',
  textMessageQuote: 'diary-chat.text-message-quote',
  identityPickerSheet: 'diary-chat.identity-picker-sheet',
  identityPickerList: 'diary-chat.identity-picker-list',
  identityPickerOption: 'diary-chat.identity-picker-option',
  identityPickerCancel: 'diary-chat.identity-picker-cancel',
  identityAvatar: 'diary-chat.identity-avatar',
  timeMachine: 'diary-chat.time-machine',
  timeMachineTag: 'diary-chat.time-machine-tag',
  timeMachineTagRemove: 'diary-chat.time-machine-tag-remove',
  timeMachinePicker: 'diary-chat.time-machine-picker',
  timeMachinePickerConfirm: 'diary-chat.time-machine-picker-confirm',
  timeMachinePickerCancel: 'diary-chat.time-machine-picker-cancel',
  timeMachineVipDialog: 'diary-chat.time-machine-vip-dialog',
  timeMachineVipConfirm: 'diary-chat.time-machine-vip-confirm',
  timeMachineVipCancel: 'diary-chat.time-machine-vip-cancel',
} as const;

export const DiarySearch = {
  page: 'diary-search.page',
  content: 'diary-search.content',
  byDate: 'diary-search.by-date',
  byMedia: 'diary-search.by-media',
} as const;

export const DiaryMedia = {
  page: 'diary-media.page',
  content: 'diary-media.content',
  empty: 'diary-media.empty',
  month: 'diary-media.month',
  imageButton: 'diary-media.image-button',
  image: 'diary-media.image',
  videoButton: 'diary-media.video-button',
  videoThumbnail: 'diary-media.video-thumbnail',
} as const;

export const Settings = {
  page: 'settings.page',
  content: 'settings.content',
  profile: 'settings.profile',
  identities: 'settings.identities',
  preferences: 'settings.preferences',
  preferencesPage: 'settings.preferences-page',
  preferencesContent: 'settings.preferences-content',
  streak: 'settings.streak',
  totalEntries: 'settings.total-entries',
  notebooks: 'settings.notebooks',
  s3: 'settings.s3',
  membership: 'settings.membership',
  ai: 'settings.ai',
  speechRecognition: 'settings.speech-recognition',
  import: 'settings.import',
  language: 'settings.language',
  display: 'settings.display',
  authentication: 'settings.authentication',
  analytics: 'settings.analytics',
  theme: 'settings.theme',
  version: 'settings.version',
  checkUpdates: 'settings.check-updates',
  automaticUpdates: 'settings.automatic-updates',
  exitExperience: 'settings.exit-experience',
  seedExperienceData: 'settings.seed-experience-data',
  exitExperienceDialog: 'settings.exit-experience-dialog',
  exitExperienceConfirm: 'settings.exit-experience-confirm',
  exitExperienceCancel: 'settings.exit-experience-cancel',
} as const;

export const AppLockSettings = {
  page: 'app-lock-settings.page',
  content: 'app-lock-settings.content',
  switch: 'app-lock-settings.switch',
  unsupportedHint: 'app-lock-settings.unsupported-hint',
  memberOnlyDialog: 'app-lock-settings.member-only-dialog',
  noSyncDialog: 'app-lock-settings.no-sync-dialog',
  disableDialog: 'app-lock-settings.disable-dialog',
  disableConfirm: 'app-lock-settings.disable-confirm',
  enableCard: 'app-lock-settings.enable-card',
  keyInput: 'app-lock-settings.key-input',
  keyError: 'app-lock-settings.key-error',
  confirmEnable: 'app-lock-settings.confirm-enable',
  cancelEnable: 'app-lock-settings.cancel-enable',
} as const;

export const AppLock = {
  screen: 'app-lock.screen',
  deviceAuth: 'app-lock.device-auth',
  useRecoveryKey: 'app-lock.use-recovery-key',
  keyInput: 'app-lock.key-input',
  keyError: 'app-lock.key-error',
  unlock: 'app-lock.unlock',
} as const;

export const MembershipSettings = {
  page: 'membership-settings.page',
  content: 'membership-settings.content',
  purchasePage: 'membership-settings.purchase-page',
  purchaseContent: 'membership-settings.purchase-content',
  mbdPage: 'membership-settings.mbd-page',
  mbdContent: 'membership-settings.mbd-content',
  memberId: 'membership-settings.member-id',
  status: 'membership-settings.status',
  featureChatBackground: 'membership-settings.feature-chat-background',
  featureTimeMachine: 'membership-settings.feature-time-machine',
  featureMessageColor: 'membership-settings.feature-message-color',
  featureAuthentication: 'membership-settings.feature-authentication',
  futureMessagesEntry: 'membership-settings.future-messages-entry',
  futureMessagesPage: 'membership-settings.future-messages-page',
  futureMessagesContent: 'membership-settings.future-messages-content',
  futureMessagesItem: 'membership-settings.future-messages-item',
  futureMessagesEmpty: 'membership-settings.future-messages-empty',
  futureMessagesDelete: 'membership-settings.future-messages-delete',
  futureMessagesDeleteDialog: 'membership-settings.future-messages-delete-dialog',
  futureMessagesDeleteConfirm: 'membership-settings.future-messages-delete-confirm',
  futureMessagesDeleteCancel: 'membership-settings.future-messages-delete-cancel',
  purchaseEntry: 'membership-settings.purchase-entry',
  appStoreRestore: 'membership-settings.app-store-restore',
  mbdChannel: 'membership-settings.mbd-channel',
  mbdPurchaseLink: 'membership-settings.mbd-purchase-link',
  mbdOrderId: 'membership-settings.mbd-order-id',
  redeemMbd: 'membership-settings.redeem-mbd',
} as const;

export const AISettings = {
  page: 'ai-settings.page',
  content: 'ai-settings.content',
  speechRecognition: 'ai-settings.speech-recognition',
} as const;

export const SpeechRecognitionSettings = {
  page: 'speech-recognition-settings.page',
  content: 'speech-recognition-settings.content',
  add: 'speech-recognition-settings.add',
  autoTranscribe: 'speech-recognition-settings.auto-transcribe',
  dataSharingConsent: 'speech-recognition-settings.data-sharing-consent',
  apiKey: 'speech-recognition-settings.api-key',
  secretKey: 'speech-recognition-settings.secret-key',
  test: 'speech-recognition-settings.test',
  save: 'speech-recognition-settings.save',
  delete: 'speech-recognition-settings.delete',
} as const;

export const ImportSettings = {
  page: 'import-settings.page',
  content: 'import-settings.content',
  minimalDiary: 'import-settings.minimal-diary',
} as const;

export const MinimalDiaryImport = {
  page: 'minimal-diary-import.page',
  content: 'minimal-diary-import.content',
  resultPage: 'minimal-diary-import.result-page',
  resultContent: 'minimal-diary-import.result-content',
  file: 'minimal-diary-import.file',
  fileInput: 'minimal-diary-import.file-input',
  existingNotebook: 'minimal-diary-import.existing-notebook',
  start: 'minimal-diary-import.start',
  parseStatus: 'minimal-diary-import.parse-status',
  progress: 'minimal-diary-import.progress',
  resultStatus: 'minimal-diary-import.result-status',
  resultOk: 'minimal-diary-import.result-ok',
  error: 'minimal-diary-import.error',
  successToast: 'minimal-diary-import.success-toast',
} as const;

export const Profile = {
  page: 'profile.page',
  content: 'profile.content',
  avatar: 'profile.avatar',
  avatarImage: 'profile.avatar-image',
  name: 'profile.name',
  messageColor: 'profile.message-color',
  error: 'profile.error',
} as const;

export const MessageColorUI = {
  identityPage: 'message-color.identity-page',
  profilePage: 'message-color.profile-page',
  content: 'message-color.content',
  preview: 'message-color.preview',
  /** 快捷色块：拼接从 0 开始的索引。 */
  swatchPrefix: 'message-color.swatch-',
  customInput: 'message-color.custom-input',
  customError: 'message-color.custom-error',
  textColorPrefix: 'message-color.text-color-',
} as const;

export const ProfileName = {
  page: 'profile-name.page',
  content: 'profile-name.content',
  nameInput: 'profile-name.name-input',
  save: 'profile-name.save',
} as const;

export const IdentityList = {
  page: 'identity-list.page',
  content: 'identity-list.content',
  chatEntrySwitch: 'identity-list.chat-entry-switch',
  list: 'identity-list.list',
  add: 'identity-list.add',
  item: 'identity-list.item',
  itemName: 'identity-list.item-name',
  viewArchived: 'identity-list.view-archived',
  empty: 'identity-list.empty',
} as const;

export const IdentityCreate = {
  page: 'identity-create.page',
  content: 'identity-create.content',
  nameInput: 'identity-create.name-input',
  save: 'identity-create.save',
} as const;

export const IdentityEdit = {
  page: 'identity-edit.page',
  content: 'identity-edit.content',
  name: 'identity-edit.name',
  avatar: 'identity-edit.avatar',
  messageColor: 'identity-edit.message-color',
  positionLeft: 'identity-edit.position-left',
  positionRight: 'identity-edit.position-right',
  archive: 'identity-edit.archive',
  archiveConfirm: 'identity-edit.archive-confirm',
  archiveCancel: 'identity-edit.archive-cancel',
  archiveConfirmAction: 'identity-edit.archive-confirm-action',
  unarchive: 'identity-edit.unarchive',
} as const;

export const IdentityName = {
  page: 'identity-name.page',
  content: 'identity-name.content',
  nameInput: 'identity-name.name-input',
  save: 'identity-name.save',
} as const;

export const IdentityArchived = {
  page: 'identity-archived.page',
  content: 'identity-archived.content',
  list: 'identity-archived.list',
  item: 'identity-archived.item',
  itemName: 'identity-archived.item-name',
  empty: 'identity-archived.empty',
} as const;

export const Startup = {
  page: 'startup.page',
  content: 'startup.content',
  experienceMode: 'startup.experience-mode',
  experienceConfirm: 'startup.experience-confirm',
  experienceCancel: 'startup.experience-cancel',
  experienceConfirmAction: 'startup.experience-confirm-action',
} as const;

export const LanguageSettings = {
  page: 'language-settings.page',
  content: 'language-settings.content',
  option: 'language-settings.option',
  english: 'language-settings.english',
  chinese: 'language-settings.chinese',
} as const;

export const ThemeSettings = {
  page: 'theme-settings.page',
  content: 'theme-settings.content',
  option: 'theme-settings.option',
  auto: 'theme-settings.auto',
  dark: 'theme-settings.dark',
} as const;

export const DisplaySettings = {
  page: 'display-settings.page',
  content: 'display-settings.content',
  theme: 'display-settings.theme',
  calendar: 'display-settings.calendar',
  messageLinks: 'display-settings.message-links',
  pageTransition: 'display-settings.page-transition',
} as const;

export const CalendarDisplaySettings = {
  page: 'calendar-display-settings.page',
  content: 'calendar-display-settings.content',
  newestFirst: 'calendar-display-settings.newest-first',
  oldestFirst: 'calendar-display-settings.oldest-first',
} as const;

export const CloudSync = {
  page: 'cloud-sync.page',
  setupContent: 'cloud-sync.setup-content',
  managementContent: 'cloud-sync.management-content',
  startCard: 'cloud-sync.start-card',
  enableSwitch: 'cloud-sync.enable-switch',
  createMode: 'cloud-sync.create-mode',
  importMode: 'cloud-sync.import-mode',
  channelCard: 'cloud-sync.channel-card',
  channelWebdav: 'cloud-sync.channel-webdav',
  channelS3: 'cloud-sync.channel-s3',
  s3Card: 'cloud-sync.s3-card',
  webdavCard: 'cloud-sync.webdav-card',
  webdavUrlInput: 'cloud-sync.webdav-url-input',
  webdavUsernameInput: 'cloud-sync.webdav-username-input',
  webdavPasswordInput: 'cloud-sync.webdav-password-input',
  webdavPrefixInput: 'cloud-sync.webdav-prefix-input',
  endpointInput: 'cloud-sync.endpoint-input',
  regionInput: 'cloud-sync.region-input',
  bucketInput: 'cloud-sync.bucket-input',
  accessKeyIdInput: 'cloud-sync.access-key-id-input',
  secretAccessKeyInput: 'cloud-sync.secret-access-key-input',
  prefixInput: 'cloud-sync.prefix-input',
  forcePathStyle: 'cloud-sync.force-path-style',
  testConnection: 'cloud-sync.test-connection',
  status: 'cloud-sync.status',
  keyCard: 'cloud-sync.key-card',
  generatedKey: 'cloud-sync.generated-key',
  backedUp: 'cloud-sync.backed-up',
  previousKeyInput: 'cloud-sync.previous-key-input',
  verifyKey: 'cloud-sync.verify-key',
  primaryAction: 'cloud-sync.primary-action',
  managementStatus: 'cloud-sync.management-status',
  storageGroup: 'cloud-sync.storage-group',
  storageSummary: 'cloud-sync.storage-summary',
  storageDetail: 'cloud-sync.storage-detail',
  syncContentGroup: 'cloud-sync.content-group',
  recoveryKeyValue: 'cloud-sync.recovery-key-value',
  copyRecoveryKey: 'cloud-sync.copy-recovery-key',
  deleteSync: 'cloud-sync.delete-sync',
  deleteConfirm: 'cloud-sync.delete-confirm',
  deleteBackedUp: 'cloud-sync.delete-backed-up',
  deleteConfirmAction: 'cloud-sync.delete-confirm-action',
  deleteAppLockDialog: 'cloud-sync.delete-app-lock-dialog',
  deleteAppLockConfirm: 'cloud-sync.delete-app-lock-confirm',
} as const;

export const AppUpdate = {
  dialog: 'app-update.dialog',
  dialogPanel: 'app-update.dialog-panel',
  accept: 'app-update.accept',
  ignore: 'app-update.ignore',
} as const;
