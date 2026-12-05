---
slug: hypothesis
order: 3
subject: business-statistics
title: "Hypothesis testing"
description: "Deciding whether a result is real or just noise"
visual: bell-test
---

A hypothesis test starts by assuming nothing is going on: the null hypothesis. You then ask how likely your sample result would be if the null were true. If it would be very unlikely, you reject the null.

The p-value is that likelihood. A common cut-off is 5%: if p is below 0.05, the result is called statistically significant.

## Formula

<section class="formula" tabindex="0" aria-label="Formula">Test statistic t = (Sample mean − Claimed mean) ÷ (s ÷ √n)<br>Reject the null if |t| is beyond the critical value (about 2 for 5%, two-sided)</section>

## Worked example

A delivery firm claims an average delivery time of 30 minutes. A sample of 36 deliveries averages 32.4 minutes with a standard deviation of 6.

<section class="tablebox" tabindex="0" aria-label="Worked example table"><table><tbody>
<tr><td>Standard error: 6 ÷ √36</td><td class="num">1.0</td></tr>
<tr><td>Test statistic: (32.4 − 30) ÷ 1.0</td><td class="num">2.4</td></tr>
<tr class="total"><td>p-value (two-sided)</td><td class="num">≈ 0.02</td></tr>
</tbody></table></section>

A result this far from 30 would happen only about 2% of the time if the claim were true. Reject the claim at the 5% level: deliveries take longer than 30 minutes.

## Common mistakes

1. Saying the null is proven true when you fail to reject it.
2. Confusing statistical significance with business importance.
3. Choosing one-sided or two-sided after seeing the data.
