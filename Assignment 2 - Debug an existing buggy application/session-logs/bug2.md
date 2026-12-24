I fixed the bug in `src/cart.js`, but **I haven't run any tests**. Both `node --test` and `npm test` were blocked because they needed approval, so I never saw the new test fail, and the suite isn't confirmed green.

**Root cause:** `applyPromo` saved the discount as a fixed amount, calculated from whatever was in the cart at that moment. `removeItem` and `addItem` refreshed the subtotal but not that amount, so `total` subtracted 6.85 (10% of 68.50) from 49.00 and got 42.15.

| Change | Detail |
|---|---|
| Fix | The cart now stores the promo **rate**, and `total` calculates the discount from the current subtotal. |
| New test | `test/cart-discount.test.js` covers removing and adding an item after applying a code. |
| Existing tests | Not edited. Nothing committed. |

By hand calculation, the new tests should expect 44.10 and 61.65 with the fix, and the existing 88.20 promo test should still pass.

To see the test fail without the fix and then pass with it, run these in the project folder:

```powershell
git stash push src/cart.js
npm test          # the 2 new tests should fail
git stash pop
npm test          # all tests should pass
```

You can also allow `npm test` in your permissions and ask me to run it.
