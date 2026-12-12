export const SEVERITIES = ['low', 'medium', 'high', 'critical'];

// Which statuses an incident may move to from its current one.
export const TRANSITIONS = {
  open: ['investigating'],
  investigating: ['resolved', 'open'],
  resolved: ['open'],
};

export const canTransition = (from, to) => TRANSITIONS[from]?.includes(to) ?? false;
