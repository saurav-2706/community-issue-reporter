const allowedTransitions = {
  reported: ["acknowledged"],
  acknowledged: ["in_progress"],
  in_progress: ["resolved"],
  resolved: []
};

export function canTransitionIssueStatus(currentStatus, nextStatus) {
  return Object.hasOwn(allowedTransitions, currentStatus) &&
    allowedTransitions[currentStatus].includes(nextStatus);
}

export function nextIssueStatuses(currentStatus) {
  return Object.hasOwn(allowedTransitions, currentStatus)
    ? allowedTransitions[currentStatus]
    : [];
}
