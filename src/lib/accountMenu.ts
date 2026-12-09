// The account dropdown's state, shared so a heart, "save search" or a hub address can open it.
import { reactive } from "vue";
export const acctMenu = reactive({ open: false, next: "" });
/** Opens the dropdown; `next` = where to go once signed in (a hub page needs a team account). */
export function openAccount(next = "") { acctMenu.next = next; acctMenu.open = true; window.scrollTo({ top: 0 }); }
export function closeAccount() { acctMenu.open = false; acctMenu.next = ""; }
