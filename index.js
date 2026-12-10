/**
 * Official Vuto 2 provider extension for SillyTavern (Custom Provider API v1).
 *
 * Registers Vuto in the Chat Completion Source list under "Custom Providers"
 * pointing at https://vuto.ai/v2 with model vuto-2 (524,288 context, 16,384 max output).
 * Never connects automatically and never reads or stores API keys outside SillyTavern's vault.
 */

/* global SillyTavern */

/** @typedef {import('../../../custom-providers.js').CustomProviderDefaults} CustomProviderDefaults */
/** @typedef {import('../../../custom-providers.js').ModelSetup} ModelSetup */
/** @typedef {import('../../../custom-providers.js').AuthPolicy} AuthPolicy */
/** @typedef {import('../../../custom-providers.js').CustomProviderControls} CustomProviderControls */
/** @typedef {import('../../../custom-providers.js').Registration} Registration */

const PROVIDER_ID = 'vuto';
const PROVIDER_LABEL = 'Vuto';

/** @type {CustomProviderDefaults} */
const CONNECTION = {
    custom_url: 'https://vuto.ai/v2',
    custom_model: 'vuto-2',
    custom_include_headers: '',
    custom_exclude_body: '- top_k',
    custom_include_body: '',
    custom_prompt_post_processing: '',
};

/** @type {ModelSetup} */
const MODELS = {
    mode: 'discover',
    suggestions: [
        { id: 'vuto-2', label: 'Vuto 2 (524K context)' },
    ],
};

/** @type {AuthPolicy} */
const AUTH = { mode: 'bearer', required: true };

const LINKS = {
    documentationUrl: 'https://vuto.ai/developers',
    supportUrl: 'https://vuto.ai/help',
    note: 'Get an API key at vuto.ai/console/keys ($1/1M in, $0.03/1M cached, $4/1M out).',
};

/** @type {CustomProviderControls} */
const CONTROLS = {
    hide: ['top_k'],
    show: ['function_calling', 'inline_media'],
};

const DEFAULT_SETTINGS = {
    reasoningEffort: 'auto',
};

const OWN_INPUTS = [
    {
        key: 'reasoningEffort',
        label: 'Reasoning effort',
        options: [
            { value: 'auto', label: 'Default (do not override)' },
            { value: 'none', label: 'None (disable reasoning)' },
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'max', label: 'Max' },
        ],
    },
];

const SETTINGS_KEY = `provider_${PROVIDER_ID}`;
const LOG_PREFIX = `[Provider: ${PROVIDER_LABEL}]`;
/** @type {Registration|null} */
let registration = null;

function getSettings() {
    const { extensionSettings } = SillyTavern.getContext();
    extensionSettings[SETTINGS_KEY] = { ...DEFAULT_SETTINGS, ...extensionSettings[SETTINGS_KEY] };
    return extensionSettings[SETTINGS_KEY];
}

function isActive() {
    return Boolean(registration) && SillyTavern.getContext().customProviders.active() === registration.id;
}

function addBodyParameter(request, name, value) {
    const line = `${name}: ${JSON.stringify(value)}`;
    request.custom_include_body = [request.custom_include_body, line].filter(Boolean).join('\n');
}

function adjustRequest(request, settings) {
    if (request.max_tokens !== undefined && request.max_completion_tokens === undefined) {
        request.max_completion_tokens = request.max_tokens;
        delete request.max_tokens;
    }

    if (settings.reasoningEffort && settings.reasoningEffort !== 'auto') {
        addBodyParameter(request, 'reasoning_effort', settings.reasoningEffort);
    }
}

function onRequestReady(request, context) {
    if (registration && context?.customProviderId === registration.id) {
        adjustRequest(request, getSettings());
    }
}

function renderOwnInputs() {
    const slot = document.getElementById('custom_provider_extension_settings');
    if (!slot || !isActive() || slot.childElementCount) {
        return;
    }

    const settings = getSettings();
    for (const input of OWN_INPUTS) {
        const label = document.createElement('label');
        label.textContent = input.label;
        const select = document.createElement('select');
        select.className = 'text_pole';
        for (const option of input.options) {
            select.add(new Option(option.label, option.value));
        }
        select.value = settings[input.key];
        select.addEventListener('change', () => {
            settings[input.key] = select.value;
            SillyTavern.getContext().saveSettingsDebounced();
        });
        label.appendChild(select);
        slot.appendChild(label);
    }
}

export function onActivate() {
    if (registration) {
        return;
    }

    const { customProviders, eventSource, eventTypes } = SillyTavern.getContext();
    if (!customProviders || customProviders.apiVersion !== 1) {
        console.warn(`${LOG_PREFIX} This SillyTavern version does not support Custom providers (API version 1). Nothing was added.`);
        return;
    }

    try {
        registration = customProviders.register(PROVIDER_ID, {
            label: PROVIDER_LABEL,
            defaults: CONNECTION,
            models: MODELS,
            auth: AUTH,
            controls: CONTROLS,
            ...LINKS,
        });
    } catch (error) {
        console.error(`${LOG_PREFIX} Could not register the provider:`, error);
        return;
    }

    eventSource.on(eventTypes.CHAT_COMPLETION_SETTINGS_READY, onRequestReady);
    eventSource.on(eventTypes.CUSTOM_CONNECTION_CHANGED, renderOwnInputs);
    eventSource.on(eventTypes.CHATCOMPLETION_SOURCE_CHANGED, renderOwnInputs);
    renderOwnInputs();
}

export function onDisable() {
    if (!registration) {
        return;
    }

    const { eventSource, eventTypes } = SillyTavern.getContext();
    eventSource.removeListener(eventTypes.CHAT_COMPLETION_SETTINGS_READY, onRequestReady);
    eventSource.removeListener(eventTypes.CUSTOM_CONNECTION_CHANGED, renderOwnInputs);
    eventSource.removeListener(eventTypes.CHATCOMPLETION_SOURCE_CHANGED, renderOwnInputs);
    registration.unregister();
    registration = null;
    document.getElementById('custom_provider_extension_settings')?.replaceChildren();
}
