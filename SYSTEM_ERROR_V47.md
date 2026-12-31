# System tab error: "Cannot read properties of undefined (reading 'maintenanceMessage')" (v47)

## What the error means
The System tab asked the server for health data and received nothing (undefined). The tab then
tried to read a field from that empty answer.

## What was checked
- The server function always returns a complete object, on every path, including database failures.
- The shared sign-in middleware returns the result correctly.
- The function's imports and helpers are present.
- No other part of the site calls this function.

So the empty answer is coming from the request or the running build, not from the health data.

## What changed
- System: an empty answer now shows a clear message instead of an internal error, and the page
  stays usable. Health counts show 0 instead of failing when a value is missing.
- Setup, Security and Settings: the same check is applied to their data, so an empty answer
  shows a message instead of a crash. Security events no longer show "No events logged yet"
  when the list failed to load.

## To find the cause (please do these and send the results)
1. Do a clean rebuild and a hard reload (Ctrl+Shift+R). Old cached code can call a function that
   no longer exists.
2. Open the browser's developer tools → Network tab. Click System. Find the request whose name
   includes "systemHealth". Send its status code and the first lines of its response.
3. Send the server log for the same moment, if you can access it. Any error printed there names
   the real fault.
