---
slug: npv-irr
order: 1
subject: corporate-finance
title: "NPV and IRR"
description: "Why a project that returns more cash can still destroy value"
visual: discount
---

Money has a time value, so cash arriving later is worth less today. Net present value (NPV) discounts every future cash flow back to today at the investors' required return and subtracts the investment. If NPV is positive, the project earns more than investors require and creates value.

The internal rate of return (IRR) is the discount rate that makes NPV exactly zero. Accept a project when its IRR beats the required return. When NPV and IRR disagree, for example when comparing projects of very different sizes, trust NPV.

## Formula

<section class="formula" tabindex="0" aria-label="Formula">NPV = −Investment + Σ Cash flowₜ ÷ (1 + r)ᵗ<br>IRR = the r at which NPV = 0</section>

## Worked example

A project costs $1,000 today and pays $400 a year for three years. The required return is 10%.

<section class="tablebox" tabindex="0" aria-label="Worked example table"><table><thead>
<tr><th scope="col">Year</th><th scope="col" class="num">Cash flow</th><th scope="col" class="num">Discount factor</th><th scope="col" class="num">Present value</th></tr></thead><tbody>
<tr><td>0</td><td class="num">−$1,000</td><td class="num">1.000</td><td class="num">−$1,000.0</td></tr>
<tr><td>1</td><td class="num">$400</td><td class="num">0.909</td><td class="num">$363.6</td></tr>
<tr><td>2</td><td class="num">$400</td><td class="num">0.826</td><td class="num">$330.6</td></tr>
<tr><td>3</td><td class="num">$400</td><td class="num">0.751</td><td class="num">$300.5</td></tr>
<tr class="total"><td>NPV</td><td class="num"></td><td class="num"></td><td class="num">−$5.3</td></tr>
</tbody></table></section>

The project returns $1,200 in total, more than it costs, yet NPV is slightly negative. Its IRR is about 9.7%, just below the 10% investors require. Reject it.

## Common mistakes

1. Adding cash flows without discounting them.
2. Discounting accounting profit instead of free cash flow.
3. Choosing between mutually exclusive projects by IRR instead of NPV.
