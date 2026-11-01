# peedeeif: Data and Access (plain English)

| Record | What is stored | Who can see it | Who can change or delete it |
|---|---|---|---|
| Profile | GitHub user ID, display name, avatar link, email if GitHub provides it | That user | That user (delete account removes everything) |
| Saved document | Name, size, checksum, storage location, created date | That user | That user |
| Document version | Which saved document, GitHub repository, branch, file path, commit ID, commit message, date | That user | That user (deleting the record does not delete the GitHub commit) |
| History entry | Action (merge, split, compress, sign, commit, pull), input file names, time, link to result | That user | That user can delete. The app cannot edit entries. |
| GitHub connection | GitHub installation ID, list of connected repositories, encrypted tokens | Server only. The user sees only repository names, never tokens. | Server on the user's behalf. The user can disconnect. |
| Stored file (PDF) | The PDF bytes in private Storage under the user's own folder | That user | That user |
| Temporary file | Pulled-from-GitHub or in-progress files | That user | Deleted automatically after 24 hours |

## How records link
One profile has many saved documents. A saved document has many versions. A
history entry may point to one saved document. A connection belongs to one
profile.

## Rules
1. Row-level security is switched on for every table, with no exceptions.
2. File paths start with the user's ID. Storage rules allow access only to that folder.
3. Tokens are encrypted before storage and are never readable from the browser.
4. Visitors (not signed in) have no stored data at all.
5. No other user, and no admin screen, can read a user's documents. The owner's database access is a risk covered in the security notes.
6. Deleting a saved document deletes its file. Deleting an account deletes all of the user's records and files.

## Sensitive data flags
- PDFs can contain anything, including personal or confidential information. We treat every file as sensitive.
- GitHub tokens are the highest-risk item. Encrypt them, never log them, never send them to the browser.
- Email addresses are personal data. Store only if needed.
- No children's data, payment data or passwords are collected.

## Not stored
Visitor files, plaintext tokens, PDF contents in the database (only in Storage), IP addresses beyond what the host logs.
