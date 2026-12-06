import{n as e,t}from"./jsx-runtime-jO97T933.js";import{A as n,P as r,d as i,f as a,o,s}from"./index-0VkiBvIb.js";import{t as c}from"./sources-sPAh5pk-.js";import{p as l}from"./LearningPageView-D2R2CIxV.js";var u=e(),d={en:{heading:`Implement it: compositing a ray`,intro:[`A camera ray passes through glowing, absorbing material. To color its pixel, split the ray into bins, treat each bin as a slab of constant density and color, and walk from front to back: each slab absorbs part of the light that reaches it and adds its own glow, weighted by how much light still gets through. Whatever survives every slab shows the background.`,`The computation needs only the bin edges, a density and a color per bin, and the background. It returns the color, the accumulated opacity and, along the way, every intermediate quantity: interval lengths, optical thickness, opacity, transmittance and weights. The same steps run here in TypeScript, in a standalone C++ header and in NumPy, all checked against one shared specification.`],contract:{heading:`Inputs and outputs`,intro:`Each array has one row per bin; a batch adds a leading axis of $R$ rays. Bins may have equal widths (the convention in this module’s examples) or unequal ones: interval lengths are always the differences of consecutive edges.`,columns:{name:`Name`,single:`One ray`,batch:`Batch of R rays`,unit:`Unit`,meaning:`Meaning`},inputs:`Inputs`,outputs:`Outputs`,rows:{edges:{unit:`units of $t$`,meaning:`Bin boundaries along the ray, strictly increasing and finite.`},sigma:{unit:`per unit of $t$`,meaning:`Density (extinction) in each bin. Infinity means a fully opaque bin.`},rgb:{unit:`radiance`,meaning:`Color each bin emits, red, green and blue. Values above 1 (bright, HDR light) are fine.`},background:{unit:`radiance`,meaning:`Color behind the far edge.`},alpha:{unit:`probability`,meaning:`Chance that light reaching bin $i$ stops inside it.`},transmittance:{unit:`probability`,meaning:`Light reaching each bin, ending with $T_N$, the share left for the background.`},weight:{unit:`probability`,meaning:`Chance of stopping in bin $i$: how much its color counts.`},opacity:{unit:`probability`,meaning:`Chance of stopping anywhere on the ray.`},color:{unit:`radiance`,meaning:`The pixel: bins and background together.`}},validation:`Invalid input is rejected with a message rather than repaired: mismatched shapes, edges that are not strictly increasing, negative or missing densities, or colors that are not finite numbers.`},oneRay:{heading:`One ray, step by step`,intro:`Every number below is computed in this page by the TypeScript implementation. Change a density and watch the light redistribute: what one bin absorbs, the bins behind it never receive.`,presetsLabel:`Example rays`,presets:{"ray-a":`Ray A (dense)`,"ray-b":`Ray B (faint)`,opaque:`Opaque first bin`,unequal:`Unequal bins`},densitiesLabel:`Densities`,densityLabel:e=>`Density of bin ${e}`,infinityHint:`Type “Infinity” for a fully opaque bin.`,invalidDensity:`Enter a number of at least 0, or Infinity.`,columns:{bin:`Bin`,length:`Length $\\delta_i$`,density:`Density $\\sigma_i$`,thickness:`Thickness $x_i$`,opacity:`Opacity $\\alpha_i$`,transmittance:`Light in $T_i$`,weight:`Weight $w_i$`,contribution:`Contribution $w_i\\,\\mathbf c_i$`},background:`Background, weighted by $T_N$`,total:`Pixel color $\\mathbf C$`,opacity:`Accumulated opacity $A$`,sumCheck:e=>`Weights plus leftover light: ${e}. Every bit of light either stops in a bin or reaches the background.`,howToRead:`Read each row left to right: light $T_i$ reaches the bin, a fraction $\\alpha_i$ of it stops there, and that stopped share, the weight $w_i = T_i\\,\\alpha_i$, is how much the bin’s color counts. The rest moves on to the next row.`,blocked:e=>`Bin ${e} has opacity 1: it stops all the light that reaches it. No light gets past it, so every bin behind it has $T = 0$ and weight 0 and adds nothing to the pixel, whatever its density or color; the background gets nothing either.`,swatch:`Color swatch of the computed pixel`},batch:{summary:`Many rays at once`,intro:`A renderer composites thousands of rays. Stacking rays gives every array a leading axis $R$; the per-ray computation is unchanged. Here rays A, B and the opaque ray, which share their edges, go through renderRays in one call.`,call:`The call`,shapes:`Array shapes`,ray:(e,t)=>`r = ${e}: ${t}`},tracks:{heading:`Three implementations`,intro:`Each language does the same computation in its own idiom, with its own strengths. Choose any one; none is a prerequisite for another.`,tabsLabel:`Implementation language`,names:{typescript:`TypeScript`,cpp:`C++`,numpy:`NumPy`},roles:{typescript:`Runs in this page: the module’s worked examples, the playground’s CPU check, the Volume Rendering Lab and the research workflow all use it.`,cpp:`A standalone, header-only C++17 reference in the style of CPU rendering code: value types for colors, a front-to-back accumulator and errors for invalid input. An educational reference, not an optimized renderer.`,numpy:`Vectorized over rays and bins: cumulative sums instead of loops, the way research prototypes are usually written.`},supports:`Covers`,notIncluded:`Not included`,scope:{typescript:{supports:[`one ray, one color channel (renderBins)`,`batches of RGB rays as flat arrays (renderRays)`,`equal and unequal bins, opaque bins`,`weighted and conditional depth`],notIncluded:[`sample placement and NeRF’s sample spacing`,`early termination (in the module’s own example)`,`GPU execution`]},cpp:{supports:[`one RGB ray, double precision`,`equal and unequal bins, opaque bins`,`weighted and conditional depth`,`C++17 and C++20, no dependencies`],notIncluded:[`batches and multithreading`,`ray marching through a field, acceleration structures`,`GPU code`]},numpy:{supports:[`one ray or a batch, shapes (R, N)`,`equal and unequal bins, opaque bins`,`weighted and conditional depth`],notIncluded:[`gradients and training (a later PyTorch milestone)`,`NeRF’s sample spacing and hierarchical sampling`,`GPU execution`]}},showCode:(e,t)=>`${e} (${t} lines)`,copy:`Copy code`,copied:`Copied`,copyFailed:`Copying isn’t available here; select the code instead.`,run:`Run it`,runInPage:`Already running in this page; the step-by-step table above calls it. To run its tests, use npm test in this repository.`,checked:(e,t,n)=>`Checked ${e}: ${t}. Result: ${n}.`},equationMap:{heading:`Equations and code`,intro:`Each equation of the specification and the lines that compute it in each implementation, found from the “Eq.” markers in the files themselves. The same lines are highlighted in the code above.`,columns:{equation:`Equation`,meaning:`What it computes`},meanings:{1:`optical thickness of a bin, from its length`,2:`optical depth in front of a bin`,3:`transmittance: light reaching a bin`,4:`opacity of a bin, in the stable form`,5:`weight: chance of stopping in a bin`,6:`pixel color, bins plus background`,7:`accumulated opacity`},line:e=>e.length===1?`line ${e[0]}`:`lines ${e.join(`, `)}`,missing:`—`},verification:{summary:`How the results are checked`,paragraphs:[`No implementation checks itself against another. A language-neutral specification defines the computation, and a separate program computes the expected answers at 60 significant digits from the definitions alone. All three implementations must reproduce them.`,`Thirteen cases cover the module’s worked rays, a slab split into 1, 4 and 16 bins, an empty ray, an infinitely dense bin, a bin of optical thickness $10^{-12}$, unequal bins, bright (HDR) colors and a 64-bin ray. Analytic checks come on top: a uniform slab gives $A = 1 - e^{-\\sigma L}$ however it is split, stretching $t$ while shrinking $\\sigma$ changes nothing, and weights plus leftover light always add up to 1.`,`The intermediate quantities are checked as well as the final color, so an error that happens to cancel in the pixel is still caught. Deliberately broken versions (computing $1 - e^{-x}$ directly, or a transmittance off by one part in a billion) fail these tests.`],exactHeading:`A case you can check by hand`,exactIntro:`With densities $\\ln 2$, $\\ln 4$, $0$ and $\\ln 2$ over bins of length 1, the opacities are $1/2$, $3/4$, $0$ and $1/2$, so the weights are simple fractions:`,expected:`Exact`,computed:`Computed here`,toleranceHeading:`Tolerance`,tolerance:[`Agreement means $|a - e| \\le 10^{-300} + 10^{-12}\\,|e|$. The relative part leaves room for rounding in binary64 arithmetic and for different but equivalent summation orders in the three languages.`,`The absolute part is tiny on purpose: a small value such as an opacity of $10^{-12}$ must still match relatively, so a formula that loses precision can’t pass as “close to zero”. Expected zeros must come out as zero.`,`This is an acceptance test on these cases, not a promise of 12 correct digits for every possible input.`]},downloads:{heading:`Download and run`,intro:`Save the files in one folder, keeping the paths shown (for example cpp/volume_rendering.hpp next to fixtures/), and run the commands from that folder.`,shared:`Shared by every implementation`,layout:`Folder layout`,license:`These files are provided for reading and running while you learn. A reuse license for the original implementation files has not been granted yet.`,download:e=>`Download ${e}`},exercises:{heading:`Try it yourself`,intro:`Optional. Each has a hint about what to notice; there is nothing to submit.`,lookFor:`What to look for`,items:[{question:`Write the transmittance loop yourself from Eqs. 2 and 3, using a running sum of optical thickness, and compare your $T_i$ with the table for ray A.`,lookFor:`Ray A gives $T = 1, 0.606531, 0.223130$ and leaves $T_N = 0.030197$ for the background. A running product of $(1 - \\alpha_i)$ gives the same values up to rounding.`},{question:`In your own implementation, split one bin of ray A into two halves with the same density. Which outputs change?`,lookFor:`The opacity, the color and the leftover light stay the same: a uniform slab absorbs $1 - e^{-\\sigma L}$ however it is divided. Only the list of weights gets longer.`},{question:`Make the first bin of ray B fully opaque (density Infinity).`,lookFor:`Its weight becomes 1, every bin behind it gets weight 0, and the pixel is exactly that bin’s color. The computation stays finite: no infinities or NaN reach the output.`},{question:`Compute $1 - e^{-x}$ and $-\\mathrm{expm1}(-x)$ for $x = 10^{-12}$ in your language.`,lookFor:`The direct form keeps only about four correct significant digits; expm1 keeps full precision. That is why every implementation here uses it.`}]},connections:{heading:`Connections`,math:`The Mathematics view derives these equations: transmittance, weights as probabilities, and the depth moments.`,playground:`The Volume Rendering Playground runs this computation for every pixel on the GPU; picking a pixel recomputes its ray with this TypeScript code.`,integrals:`Integrals as sums shows why the rendering integral becomes this sum.`,nerf:`NeRF composites with the same weights, but places its samples randomly and uses the spacing between them as interval lengths; that discretization, and hierarchical sampling, are covered on the NeRF page.`,research:`The Research workflow compares sampling strategies against its own independent analytic reference.`,papers:`Max (1995) and the NeRF paper are the primary sources for the model and its discrete sum.`}},"zh-CN":{heading:`动手实现：沿一条光线合成`,intro:[`一条相机光线穿过会发光、也会吸收光的物质。要给它的像素上色，就把光线分成若干区间，把每个区间看作密度和颜色都不变的一层薄片，然后由前到后走一遍：每层薄片吸收到达它的一部分光，再加上自己的发光，按仍能透过来的光的多少加权。穿过所有薄片后剩下的光，显示的是背景。`,`计算只需要区间边界、每个区间的密度和颜色，以及背景。它返回颜色和累积不透明度，并在过程中给出每个中间量：区间长度、光学厚度、不透明度、透射率和权重。同样的步骤在这里分别用 TypeScript、一个独立的 C++ 头文件和 NumPy 实现，三者都对照同一份共享规范进行检验。`],contract:{heading:`输入与输出`,intro:`每个数组每个区间占一行；批量计算时在最前面加一个长度为 $R$ 的光线维度。区间可以等宽（本模块例子中的约定），也可以不等宽：区间长度始终是相邻边界之差。`,columns:{name:`名称`,single:`一条光线`,batch:`R 条光线一批`,unit:`单位`,meaning:`含义`},inputs:`输入`,outputs:`输出`,rows:{edges:{unit:`$t$ 的单位`,meaning:`沿光线的区间边界，严格递增且有限。`},sigma:{unit:`每单位 $t$`,meaning:`每个区间的密度（消光系数）。Infinity 表示完全不透明的区间。`},rgb:{unit:`辐射亮度`,meaning:`每个区间发出的颜色（红、绿、蓝）。大于 1 的值（明亮的 HDR 光）也可以。`},background:{unit:`辐射亮度`,meaning:`远边界后面的颜色。`},alpha:{unit:`概率`,meaning:`到达第 $i$ 个区间的光在其中停下的概率。`},transmittance:{unit:`概率`,meaning:`到达每个区间的光，最后一项 $T_N$ 是留给背景的份额。`},weight:{unit:`概率`,meaning:`在第 $i$ 个区间停下的概率，也就是它的颜色占多少分量。`},opacity:{unit:`概率`,meaning:`在光线上任何地方停下的概率。`},color:{unit:`辐射亮度`,meaning:`像素颜色：各区间与背景之和。`}},validation:`无效输入会被拒绝并给出说明，而不会被悄悄修正：形状不匹配、边界不严格递增、密度为负或缺失，或颜色不是有限数值。`},oneRay:{heading:`一条光线，一步一步`,intro:`下面的每个数字都由 TypeScript 实现在本页中实时算出。改变一个密度，看看光怎样重新分配：一个区间吸收掉的光，后面的区间就再也收不到了。`,presetsLabel:`示例光线`,presets:{"ray-a":`光线 A（较密）`,"ray-b":`光线 B（较淡）`,opaque:`第一个区间不透明`,unequal:`不等宽区间`},densitiesLabel:`密度`,densityLabel:e=>`第 ${e} 个区间的密度`,infinityHint:`输入“Infinity”表示完全不透明的区间。`,invalidDensity:`请输入不小于 0 的数，或 Infinity。`,columns:{bin:`区间`,length:`长度 $\\delta_i$`,density:`密度 $\\sigma_i$`,thickness:`厚度 $x_i$`,opacity:`不透明度 $\\alpha_i$`,transmittance:`到达的光 $T_i$`,weight:`权重 $w_i$`,contribution:`贡献 $w_i\\,\\mathbf c_i$`},background:`背景，按 $T_N$ 加权`,total:`像素颜色 $\\mathbf C$`,opacity:`累积不透明度 $A$`,sumCheck:e=>`权重加上剩下的光：${e}。每一份光要么停在某个区间里，要么到达背景。`,howToRead:`每一行从左往右读：到达这个区间的光是 $T_i$，其中比例为 $\\alpha_i$ 的光停在这里；停下的这一份，也就是权重 $w_i = T_i\\,\\alpha_i$，决定这个区间的颜色占多少分量。其余的光继续进入下一行。`,blocked:e=>`第 ${e} 个区间的不透明度为 1：到达它的光全部停在这里。没有光能穿过它，所以它后面的每个区间都有 $T = 0$、权重为 0，不论密度和颜色是多少，都不会给像素增加任何东西；背景也得不到任何光。`,swatch:`算出的像素颜色色块`},batch:{summary:`一次计算多条光线`,intro:`渲染器要合成成千上万条光线。把光线叠在一起，每个数组前面就多了一个维度 $R$；每条光线的计算本身不变。这里把共享边界的光线 A、光线 B 和不透明光线一次交给 renderRays。`,call:`调用`,shapes:`数组形状`,ray:(e,t)=>`r = ${e}：${t}`},tracks:{heading:`三种实现`,intro:`每种语言都用自己的惯用写法完成同样的计算，各有所长。任选其一即可，没有哪一种是另一种的前提。`,tabsLabel:`实现语言`,names:{typescript:`TypeScript`,cpp:`C++`,numpy:`NumPy`},roles:{typescript:`在本页中运行：本模块的计算示例、演示场的 CPU 校验、体积渲染实验室和研究工作流都用它。`,cpp:`一个独立的、只有头文件的 C++17 参考实现，风格接近 CPU 渲染代码：颜色用值类型，由前到后的累加器，无效输入时报错。它是教学用的参考实现，不是经过优化的渲染器。`,numpy:`对光线和区间做向量化计算：用累积和代替循环，这是研究原型通常的写法。`},supports:`支持`,notIncluded:`不包括`,scope:{typescript:{supports:[`一条光线、一个颜色通道（renderBins）`,`以扁平数组表示的批量 RGB 光线（renderRays）`,`等宽和不等宽区间、不透明区间`,`加权深度和条件深度`],notIncluded:[`采样点的放置和 NeRF 的采样间距`,`提前终止（见本模块自己的例子）`,`GPU 上的执行`]},cpp:{supports:[`一条 RGB 光线，双精度`,`等宽和不等宽区间、不透明区间`,`加权深度和条件深度`,`C++17 和 C++20，无外部依赖`],notIncluded:[`批量计算和多线程`,`在场中步进的光线行进、加速结构`,`GPU 代码`]},numpy:{supports:[`一条光线或一批光线，形状 (R, N)`,`等宽和不等宽区间、不透明区间`,`加权深度和条件深度`],notIncluded:[`梯度和训练（之后的 PyTorch 阶段）`,`NeRF 的采样间距和层次化采样`,`GPU 上的执行`]}},showCode:(e,t)=>`${e}（${t} 行）`,copy:`复制代码`,copied:`已复制`,copyFailed:`这里无法复制，请直接选中代码。`,run:`运行`,runInPage:`它已经在本页中运行：上面的逐步计算表就调用了它。要运行它的测试，请在本仓库中使用 npm test。`,checked:(e,t,n)=>`${e} 检验：${t}。结果：${n}。`},equationMap:{heading:`公式与代码`,intro:`规范中的每个公式，以及每种实现中计算它的代码行。行号取自文件里的“Eq.”标记；上面的代码中，这些行都以高亮显示。`,columns:{equation:`公式`,meaning:`计算的量`},meanings:{1:`区间的光学厚度，由区间长度得到`,2:`区间前方的光学深度`,3:`透射率：到达区间的光`,4:`区间的不透明度（数值稳定的形式）`,5:`权重：在区间中停下的概率`,6:`像素颜色：各区间加背景`,7:`累积不透明度`},line:e=>`第 ${e.join(`、`)} 行`,missing:`—`},verification:{summary:`结果怎样检验`,paragraphs:[`没有哪个实现是拿另一个实现来检验自己的。一份与语言无关的规范定义了这个计算，另一个独立的程序只根据定义、以 60 位有效数字算出期望结果。三种实现都必须重现这些结果。`,`共有 13 个测试用例：本模块的示例光线、分成 1、4、16 个区间的均匀薄片、空光线、密度无穷大的区间、光学厚度为 $10^{-12}$ 的区间、不等宽区间、明亮的 HDR 颜色，以及有 64 个区间的光线。此外还有解析检验：均匀薄片不论怎样划分，都有 $A = 1 - e^{-\\sigma L}$；把 $t$ 拉长同时把 $\\sigma$ 缩小，结果不变；权重加上剩下的光总是等于 1。`,`检验的不只是最终颜色，还有每个中间量，所以即使某个错误恰好在像素里相互抵消，也会被发现。故意改坏的版本（直接计算 $1 - e^{-x}$，或透射率偏差十亿分之一）都无法通过这些测试。`],exactHeading:`一个可以手算的例子`,exactIntro:`区间长度为 1、密度依次为 $\\ln 2$、$\\ln 4$、$0$、$\\ln 2$ 时，不透明度是 $1/2$、$3/4$、$0$、$1/2$，所以权重都是简单的分数：`,expected:`精确值`,computed:`本页算出`,toleranceHeading:`容差`,tolerance:[`“一致”的意思是 $|a - e| \\le 10^{-300} + 10^{-12}\\,|e|$。相对项为二进制 64 位浮点运算中的舍入误差，以及三种语言中不同但等价的求和顺序留出了余地。`,`绝对项特意取得极小：像 $10^{-12}$ 这样小的不透明度也必须在相对意义上一致，这样损失精度的公式就不能以“接近零”蒙混过关。期望值为零的量必须算出零。`,`这是针对这些用例的验收检验，并不保证对所有可能的输入都有 12 位正确数字。`]},downloads:{heading:`下载与运行`,intro:`把文件保存在同一个文件夹里，并保持所示的路径（例如 cpp/volume_rendering.hpp 与 fixtures/ 在同一层），然后在这个文件夹中运行命令。`,shared:`所有实现共用`,layout:`文件夹结构`,license:`这些文件供学习时阅读和运行。原创实现文件的再使用许可尚未授予。`,download:e=>`下载 ${e}`},exercises:{heading:`自己试试`,intro:`可选。每题都附有值得留意的地方，不需要提交任何东西。`,lookFor:`值得留意的地方`,items:[{question:`根据公式 2 和 3，自己用光学厚度的累加和写出透射率的循环，并把你的 $T_i$ 与光线 A 的表格对比。`,lookFor:`光线 A 给出 $T = 1, 0.606531, 0.223130$，并给背景留下 $T_N = 0.030197$。用 $(1 - \\alpha_i)$ 的累乘也能得到相同的值（只差舍入误差）。`},{question:`在你自己的实现中，把光线 A 的一个区间分成密度相同的两半。哪些输出会变化？`,lookFor:`不透明度、颜色和剩下的光都不变：均匀薄片不论怎样划分，吸收的都是 $1 - e^{-\\sigma L}$。只有权重列表变长了。`},{question:`把光线 B 的第一个区间设为完全不透明（密度 Infinity）。`,lookFor:`它的权重变为 1，后面每个区间的权重都是 0，像素恰好是这个区间的颜色。计算始终保持有限：输出中不会出现无穷大或 NaN。`},{question:`用你熟悉的语言，对 $x = 10^{-12}$ 分别计算 $1 - e^{-x}$ 和 $-\\mathrm{expm1}(-x)$。`,lookFor:`直接计算的形式只剩大约四位正确的有效数字；expm1 保持了全部精度。这就是这里每个实现都用它的原因。`}]},connections:{heading:`相关内容`,math:`“数学”视角推导了这些公式：透射率、作为概率的权重，以及深度的矩。`,playground:`体积渲染演示场在 GPU 上为每个像素运行这个计算；选中一个像素，会用这里的 TypeScript 代码重新计算它的光线。`,integrals:`“积分与求和近似”说明了渲染积分为什么会变成这个求和。`,nerf:`NeRF 用相同的权重合成，但它随机放置采样点，并以相邻采样点之间的距离作为区间长度；这种离散化方式和层次化采样，在 NeRF 页面中介绍。`,research:`研究工作流用它自己独立的解析参考实现，来比较不同的采样策略。`,papers:`Max（1995）和 NeRF 论文是这个模型及其离散求和的原始来源。`}}};function f(e,t=6){return e===1/0?`∞`:Number.isNaN(e)?`—`:e===0?`0`:Number(e.toPrecision(t)).toString()}function p(e){let t=e.trim();if(/^\+?(infinity|inf|∞)$/i.test(t))return 1/0;if(t===``||!/^[+]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t))return null;let n=Number(t);return Number.isFinite(n)&&n>=0?n:null}function m(e){for(let t=0;t<e.length-1;t++)if(e[t]===1)return t+1;return null}var h=`// Renders ray A from the Volume rendering module's worked example and prints every intermediate
// quantity: bin, interval length, optical thickness, opacity, transmittance and weight.
#include "volume_rendering.hpp"

#include <cstdio>

int main() {
    using namespace nrn::volume;
    const std::vector<double> edges{2, 3, 4, 5};       // three bins of length 1 on [2, 5]
    const std::vector<double> sigma{0.5, 1.0, 2.0};    // extinction per unit of t
    const std::vector<Rgb> emission{{1, 1, 1}, {0.5, 0.5, 0.5}, {0.2, 0.2, 0.2}};
    const Rgb background{0, 0, 0};

    const RayResult r = render_ray(edges, sigma, emission, background);
    std::printf("bin  [t_i, t_i+1)  delta  sigma  x=sigma*delta  alpha     T_i       w_i\\n");
    for (std::size_t i = 0; i < sigma.size(); ++i) {
        const double delta = edges[i + 1] - edges[i];
        std::printf("%3zu  [%g, %g)        %5.2f  %5.2f  %13.4f  %.6f  %.6f  %.6f\\n", i, edges[i], edges[i + 1], delta, sigma[i],
                    sigma[i] * delta, r.alpha[i], r.transmittance[i], r.weight[i]);
    }
    std::printf("residual transmittance T_N = %.6f (the background's share)\\n", r.transmittance.back());
    std::printf("accumulated opacity A      = %.6f\\n", r.opacity);
    std::printf("color C                    = (%.6f, %.6f, %.6f)\\n", r.color.r, r.color.g, r.color.b);
    std::printf("weighted depth D_w (exact) = %.6f, conditional depth D_c = %.6f\\n", r.depth_weighted_exact, *r.depth_conditional_exact);
}
`,g=`# Builds and runs the C++ volume-rendering reference with any C++17 compiler (clang++ or g++).
#   make test          C++17 build, then every check against the shared fixtures
#   make test-cxx20    the same as C++20
#   make example       prints ray A's intermediate quantities
# Deliberately no -ffast-math: it assumes there are no infinities, and an opaque bin uses sigma = inf.
CXX      ?= c++
STD      ?= c++17
CXXFLAGS ?= -O2 -Wall -Wextra -Wpedantic -Wconversion -Werror
FIXTURES := ../fixtures/volume-rendering.v1.txt
BUILD    := build

.PHONY: test test-cxx20 example clean
test: $(BUILD)/test_$(STD)
	./$(BUILD)/test_$(STD) $(FIXTURES)

test-cxx20:
	$(MAKE) test STD=c++20

example: $(BUILD)/example
	./$(BUILD)/example

$(BUILD)/test_$(STD): test_volume_rendering.cpp volume_rendering.hpp
	mkdir -p $(BUILD)
	$(CXX) -std=$(STD) $(CXXFLAGS) -o $@ test_volume_rendering.cpp

$(BUILD)/example: example.cpp volume_rendering.hpp
	mkdir -p $(BUILD)
	$(CXX) -std=$(STD) $(CXXFLAGS) -o $@ example.cpp

clean:
	rm -rf $(BUILD)
`,_=`# Volume rendering in C++: single-ray RGB compositing

A standalone, header-only reference for the emission-absorption model in \`../SPEC.md\`. It is
standard C++17 (and also builds as C++20) with no dependencies beyond the standard library.

- \`volume_rendering.hpp\`: \`render_ray(edges, sigma, emission, background)\` returns opacity,
  transmittance, weights, RGB color and depths. Equations (1)–(7) in its header comment are marked
  in the code.
- \`test_volume_rendering.cpp\`: checks the shared fixtures (computed independently at 60 digits),
  analytic results (exact fractions, Beer–Lambert subdivision and scale invariance, empty and
  opaque rays, the stable \`expm1\` form) and invariants on 2,000 seeded random rays. No test framework.
- \`example.cpp\`: prints every intermediate quantity for ray A of the Volume rendering module's
  worked example.

## Build and run

With any C++17 compiler and \`make\`:

\`\`\`bash
make test         # C++17
make test-cxx20   # the same as C++20
make example
\`\`\`

Without \`make\`:

\`\`\`bash
c++ -std=c++17 -O2 -Wall -Wextra -Wpedantic -Wconversion -Werror -o test_volume_rendering test_volume_rendering.cpp
./test_volume_rendering ../fixtures/volume-rendering.v1.txt
\`\`\`

Don't compile with \`-ffast-math\`. It assumes there are no infinities, and an opaque bin is
\`sigma = INFINITY\`.

## Using it

\`\`\`cpp
#include "volume_rendering.hpp"
using namespace nrn::volume;

RayResult r = render_ray({2, 3, 4, 5}, {0.5, 1.0, 2.0},
                         {{1, 1, 1}, {0.5, 0.5, 0.5}, {0.2, 0.2, 0.2}}, Rgb{0, 0, 0});
// r.opacity == 0.969803..., r.color.r == 0.623756..., r.weight[1] == 0.383400...
\`\`\`

Invalid inputs throw \`std::invalid_argument\`: wrong sizes, no bins, edges that are non-finite or
not strictly increasing, negative or NaN density, and non-finite colors.

## Design notes

- **Transmittance** comes from the accumulated optical depth, \`T_i = exp(-tau_i)\`, rather than a
  running product, so its rounding error doesn't grow with the number of bins.
- **Opacity** uses \`-expm1(-x)\`, which keeps full precision for thin bins: at \`x = 1e-12\`, the form
  \`1 - exp(-x)\` is already wrong in the fourth digit, and the tests demonstrate this.
- **Colors** are \`Rgb\` values with \`+=\` and scalar \`*\`, as in a renderer's radiance accumulator.
  Any range works, including HDR.
- **Not included:** GPU code, sample placement, ray marching through a field, early termination
  and acceleration structures.

## Verification record

| Date | Compiler | Standards | Flags | Result |
|---|---|---|---|---|
| 2026-12-05 | Apple clang 21.0.0 (arm64, macOS 26) | C++17, C++20 | \`-O2 -Wall -Wextra -Wpedantic -Wconversion -Werror\` | 208,211 checks, 0 failed |
| 2026-12-05 | Apple clang 21.0.0 | C++20 | \`-O1 -fsanitize=address,undefined\` | 208,211 checks, 0 failed |
| 2026-12-05 | | | | Mutation check: a naive \`1 - exp(-x)\` gives 12 failures; a 1e-9 transmittance error gives 6,304 |

No other compiler or platform has been tested yet.
`,v=`// Tests for volume_rendering.hpp, with no test framework. Three kinds of evidence:
//   1. the shared fixtures (../fixtures/volume-rendering.v1.txt), whose expected values come from an
//      independent 60-digit computation, not from this code or from the TypeScript;
//   2. analytic results (exact fractions, closed forms, subdivision and scale invariance);
//   3. invariants checked on every fixture and on seeded random rays.
// Usage: test_volume_rendering <path to volume-rendering.v1.txt>. Exit status 0 means every check passed.
#include "volume_rendering.hpp"

#include <algorithm>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <random>
#include <sstream>
#include <string>
#include <utility>
#include <vector>

using nrn::volume::RayResult;
using nrn::volume::Rgb;
using nrn::volume::render_ray;

namespace {

int checks = 0;
int failures = 0;

void check(bool ok, const std::string& what) {
    ++checks;
    if (!ok) {
        ++failures;
        std::printf("FAIL %s\\n", what.c_str());
    }
}

// |actual - expected| <= atol + rtol * |expected|, the fixture contract (SPEC.md).
bool close(double actual, double expected, double rtol, double atol) {
    if (std::isnan(expected)) return std::isnan(actual);
    return std::fabs(actual - expected) <= atol + rtol * std::fabs(expected);
}

std::string fmt(double v) {
    char buffer[64];
    std::snprintf(buffer, sizeof buffer, "%.17g", v);
    return buffer;
}

struct Fixture {
    std::string id;
    std::vector<double> edges, sigma, rgb, background, alpha, transmittance, weight, opacity, color;
    std::vector<double> depth_mid, depth_exact, depth_conditional;
};

std::vector<Rgb> to_rgb(const std::vector<double>& flat) {
    std::vector<Rgb> out;
    for (std::size_t i = 0; i + 2 < flat.size(); i += 3) out.push_back({flat[i], flat[i + 1], flat[i + 2]});
    return out;
}

std::vector<Fixture> read_fixtures(const std::string& path, double& rtol, double& atol) {
    std::ifstream in(path);
    if (!in) throw std::runtime_error("cannot open fixtures: " + path);
    std::vector<Fixture> fixtures;
    Fixture current;
    std::string line;
    while (std::getline(in, line)) {
        std::istringstream words(line);
        std::string key;
        if (!(words >> key)) continue;
        if (key == "#") {
            std::string label;
            if (words >> label && label == "tolerance") {
                std::string name;
                words >> name >> rtol >> name >> atol;
            }
            continue;
        }
        if (key == "case") { current = Fixture{}; words >> current.id; continue; }
        if (key == "end") { fixtures.push_back(current); continue; }
        std::vector<double> values;
        std::string token;
        while (words >> token) values.push_back(std::strtod(token.c_str(), nullptr));  // reads inf and nan
        std::vector<double>* target =
            key == "edges" ? &current.edges : key == "sigma" ? &current.sigma : key == "rgb" ? &current.rgb
            : key == "background" ? &current.background : key == "alpha" ? &current.alpha
            : key == "transmittance" ? &current.transmittance : key == "weight" ? &current.weight
            : key == "opacity" ? &current.opacity : key == "color" ? &current.color
            : key == "depth_weighted_midpoint" ? &current.depth_mid : key == "depth_weighted_exact" ? &current.depth_exact
            : key == "depth_conditional_exact" ? &current.depth_conditional : nullptr;
        if (!target) throw std::runtime_error("unknown fixture field: " + key);
        *target = std::move(values);
    }
    return fixtures;
}

void compare(const std::string& where, const std::vector<double>& actual, const std::vector<double>& expected, double rtol, double atol) {
    check(actual.size() == expected.size(), where + " size");
    for (std::size_t i = 0; i < std::min(actual.size(), expected.size()); ++i)
        check(close(actual[i], expected[i], rtol, atol), where + "[" + std::to_string(i) + "] = " + fmt(actual[i]) + ", expected " + fmt(expected[i]));
}

// Invariants that hold for every valid ray (SPEC.md, "Invariants").
void check_invariants(const std::string& id, const std::vector<double>& edges, const std::vector<Rgb>& emission, const Rgb& background, const RayResult& r) {
    const std::size_t n = r.weight.size();
    double weight_sum = 0.0;
    Rgb recomposed;
    bool colors_in_unit = background.r >= 0 && background.r <= 1 && background.g >= 0 && background.g <= 1 && background.b >= 0 && background.b <= 1;
    for (std::size_t i = 0; i < n; ++i) {
        check(r.weight[i] >= 0.0, id + ": weight >= 0");
        check(r.alpha[i] >= 0.0 && r.alpha[i] <= 1.0, id + ": 0 <= alpha <= 1");
        check(r.transmittance[i + 1] <= r.transmittance[i], id + ": transmittance never increases");
        weight_sum += r.weight[i];
        recomposed += r.weight[i] * emission[i];
        const Rgb& c = emission[i];
        colors_in_unit = colors_in_unit && c.r >= 0 && c.r <= 1 && c.g >= 0 && c.g <= 1 && c.b >= 0 && c.b <= 1;
    }
    const double residual = r.transmittance[n];
    check(r.transmittance[0] == 1.0, id + ": T_0 = 1");
    check(std::fabs(weight_sum + residual - 1.0) <= 1e-12, id + ": sum of weights + residual = 1 (off by " + fmt(weight_sum + residual - 1.0) + ")");
    check(close(r.opacity, weight_sum, 1e-12, 1e-300), id + ": A = sum of weights");
    recomposed += residual * background;
    check(close(r.color.r, recomposed.r, 1e-12, 1e-15) && close(r.color.g, recomposed.g, 1e-12, 1e-15) && close(r.color.b, recomposed.b, 1e-12, 1e-15),
          id + ": C = sum w_i c_i + T_N c_bg");
    if (colors_in_unit)
        check(r.color.r >= 0 && r.color.r <= 1 + 1e-15 && r.color.g >= 0 && r.color.g <= 1 + 1e-15 && r.color.b >= 0 && r.color.b <= 1 + 1e-15,
              id + ": colors in [0, 1] composite to a color in [0, 1]");
    if (r.depth_conditional_exact)
        check(*r.depth_conditional_exact >= edges.front() - 1e-12 && *r.depth_conditional_exact <= edges.back() + 1e-12,
              id + ": conditional depth lies on the ray");
    else
        check(r.opacity == 0.0, id + ": conditional depth is missing only when A = 0");
}

void fixture_tests(const std::string& path) {
    double rtol = 0, atol = 0;
    const std::vector<Fixture> fixtures = read_fixtures(path, rtol, atol);
    check(fixtures.size() >= 13, "fixture file has every case");
    check(rtol == 1e-12 && atol == 1e-300, "fixture tolerance read from the file");
    for (const Fixture& f : fixtures) {
        const std::vector<Rgb> emission = to_rgb(f.rgb);
        const Rgb background{f.background[0], f.background[1], f.background[2]};
        const RayResult r = render_ray(f.edges, f.sigma, emission, background);
        compare(f.id + " alpha", r.alpha, f.alpha, rtol, atol);
        compare(f.id + " transmittance", r.transmittance, f.transmittance, rtol, atol);
        compare(f.id + " weight", r.weight, f.weight, rtol, atol);
        compare(f.id + " opacity", {r.opacity}, f.opacity, rtol, atol);
        compare(f.id + " color", {r.color.r, r.color.g, r.color.b}, f.color, rtol, atol);
        compare(f.id + " depth_weighted_midpoint", {r.depth_weighted_midpoint}, f.depth_mid, rtol, atol);
        compare(f.id + " depth_weighted_exact", {r.depth_weighted_exact}, f.depth_exact, rtol, atol);
        compare(f.id + " depth_conditional_exact", {r.depth_conditional_exact.value_or(std::nan(""))}, f.depth_conditional, rtol, atol);
        check_invariants(f.id, f.edges, emission, background, r);
    }
    std::printf("fixtures: %zu cases from %s\\n", fixtures.size(), path.c_str());
}

void analytic_tests() {
    // Densities ln 2 and ln 4 over unit bins: alpha = 1/2, 3/4, 0, 1/2; weights 1/2, 3/8, 0, 1/16; A = 15/16.
    const double ln2 = std::log(2.0), ln4 = std::log(4.0);
    const RayResult halves = render_ray({1, 2, 3, 4, 5}, {ln2, ln4, 0, ln2}, {{1, 0, 0}, {0, 1, 0}, {0, 0, 1}, {1, 1, 1}}, {0.25, 0.5, 0.75});
    compare("exact fractions weight", halves.weight, {0.5, 0.375, 0.0, 0.0625}, 1e-15, 1e-300);
    compare("exact fractions transmittance", halves.transmittance, {1, 0.5, 0.125, 0.125, 0.0625}, 1e-15, 1e-300);
    check(close(halves.opacity, 15.0 / 16.0, 1e-15, 0), "exact fractions: A = 15/16");
    // red = 1/2 + 1/16 + (1/16)(1/4) = 37/64, green = 3/8 + 1/16 + (1/16)(1/2) = 15/32, blue = 1/16 + (1/16)(3/4) = 7/64
    check(close(halves.color.r, 37.0 / 64, 1e-15, 0) && close(halves.color.g, 15.0 / 32, 1e-15, 0) && close(halves.color.b, 7.0 / 64, 1e-15, 0),
          "exact fractions: color = (37/64, 15/32, 7/64)");

    // A single homogeneous slab: A = 1 - e^{-sigma L}, independent of how it is subdivided (Beer-Lambert).
    const double sigma = 0.7, near = 2.0, far = 6.0;
    const Rgb c{0.9, 0.6, 0.3}, bg{0.1, 0.2, 0.3};
    const double expected_opacity = -std::expm1(-sigma * (far - near));
    for (std::size_t bins : {std::size_t{1}, std::size_t{2}, std::size_t{3}, std::size_t{7}, std::size_t{16}, std::size_t{100}, std::size_t{1000}}) {
        std::vector<double> edges(bins + 1);
        for (std::size_t k = 0; k <= bins; ++k) edges[k] = k == bins ? far : near + (far - near) * static_cast<double>(k) / static_cast<double>(bins);
        const RayResult r = render_ray(edges, std::vector<double>(bins, sigma), std::vector<Rgb>(bins, c), bg);
        check(close(r.opacity, expected_opacity, 1e-13, 0), "subdivision invariance of A, " + std::to_string(bins) + " bins");
        check(close(r.color.g, expected_opacity * c.g + (1 - expected_opacity) * bg.g, 1e-13, 0), "homogeneous slab color, " + std::to_string(bins) + " bins");
        // Exact mean stopping depth of an exponential truncated to [near, far): near + L phi(sigma L).
        check(close(r.depth_weighted_exact / r.opacity, near + (far - near) * nrn::volume::stopping_fraction(sigma * (far - near)), 1e-12, 0),
              "exact conditional depth is subdivision-invariant, " + std::to_string(bins) + " bins");
    }

    // Scale invariance: stretching t by k and dividing sigma by k leaves optical thickness, alpha, weights and color unchanged.
    const std::vector<double> edges{0.5, 0.75, 1.5, 4.0}, sig{3, 0.4, 1.2};
    const std::vector<Rgb> em{{0.9, 0.1, 0.2}, {0.2, 0.8, 0.3}, {0.1, 0.3, 0.95}};
    const RayResult base = render_ray(edges, sig, em, {0.05, 0.05, 0.1});
    for (double k : {0.001, 3.0, 1e6}) {
        std::vector<double> e2, s2;
        for (double e : edges) e2.push_back(e * k);
        for (double s : sig) s2.push_back(s / k);
        const RayResult scaled = render_ray(e2, s2, em, {0.05, 0.05, 0.1});
        compare("scale invariance weight (k = " + fmt(k) + ")", scaled.weight, base.weight, 1e-12, 1e-300);
        check(close(scaled.depth_weighted_exact, k * base.depth_weighted_exact, 1e-12, 0), "depth scales with t (k = " + fmt(k) + ")");
    }

    // No material: the background exactly, and no conditional depth.
    const RayResult empty = render_ray({2, 3, 4}, {0, 0}, {{1, 1, 1}, {1, 1, 1}}, {0.3, 0.6, 0.9});
    check(empty.color.r == 0.3 && empty.color.g == 0.6 && empty.color.b == 0.9 && empty.opacity == 0.0 && !empty.depth_conditional_exact,
          "empty ray shows the background exactly");

    // An infinitely dense bin stops the ray at its front edge.
    const RayResult opaque = render_ray({2, 3, 4}, {INFINITY, 1}, {{0.5, 0.25, 1}, {1, 1, 1}}, {1, 1, 1});
    check(opaque.opacity == 1.0 && opaque.color.r == 0.5 && opaque.color.g == 0.25 && opaque.color.b == 1.0 && opaque.weight[1] == 0.0,
          "infinitely dense bin hides everything behind it");
    check(opaque.depth_conditional_exact && *opaque.depth_conditional_exact == 2.0, "infinitely dense bin: depth is its front edge");

    // Numerical stability: for x = 1e-12, 1 - exp(-x) is off in the fourth digit; -expm1(-x) is correct to the last digit.
    const double x = 1e-12, truth = 9.999999999995e-13;  // x - x^2/2 + x^3/6, rounded
    const double naive = 1.0 - std::exp(-x);
    const double stable = render_ray({0, 1}, {x}, {{1, 1, 1}}, {0, 0, 0}).alpha[0];
    check(std::fabs(naive - truth) / truth > 1e-6, "the naive form really loses precision (relative error " + fmt(std::fabs(naive - truth) / truth) + ")");
    check(std::fabs(stable - truth) / truth < 1e-15, "the stable form keeps it");
}

void random_invariant_tests() {
    std::mt19937_64 rng(20261205);  // fixed seed: the same rays on every run and machine
    std::uniform_real_distribution<double> unit(0.0, 1.0);
    for (int trial = 0; trial < 2000; ++trial) {
        const int n = 1 + static_cast<int>(unit(rng) * 64);
        std::vector<double> edges{unit(rng) * 3};
        std::vector<double> sigma;
        std::vector<Rgb> emission;
        for (int i = 0; i < n; ++i) {
            edges.push_back(edges.back() + 1e-3 + unit(rng) * 2);
            const double u = unit(rng);
            sigma.push_back(u < 0.15 ? 0.0 : u < 0.2 ? 1e3 * unit(rng) : u < 0.25 ? 1e-9 * unit(rng) : 5 * unit(rng));
            emission.push_back({unit(rng), unit(rng), unit(rng)});
        }
        const Rgb background{unit(rng), unit(rng), unit(rng)};
        check_invariants("random ray " + std::to_string(trial), edges, emission, background, render_ray(edges, sigma, emission, background));
    }
}

template <typename F>
void expect_rejected(F&& call, const std::string& what) {
    bool threw = false;
    try { call(); } catch (const std::invalid_argument&) { threw = true; }
    check(threw, "rejects " + what);
}

void contract_tests() {
    expect_rejected([] { render_ray({1}, {}, {}, {}); }, "a ray with no bins");
    expect_rejected([] { render_ray({1, 2}, {1, 1}, {{}, {}}, {}); }, "mismatched sizes");
    expect_rejected([] { render_ray({2, 1}, {1}, {{}}, {}); }, "decreasing edges");
    expect_rejected([] { render_ray({1, 1, 2}, {1, 1}, {{}, {}}, {}); }, "an empty bin");
    expect_rejected([] { render_ray({1, INFINITY}, {1}, {{}}, {}); }, "an infinite edge");
    expect_rejected([] { render_ray({1, 2}, {-1}, {{}}, {}); }, "negative density");
    expect_rejected([] { render_ray({1, 2}, {std::nan("")}, {{}}, {}); }, "NaN density");
    expect_rejected([] { render_ray({1, 2}, {1}, {{std::nan(""), 0, 0}}, {}); }, "a NaN color");
    expect_rejected([] { render_ray({1, 2}, {1}, {{}}, {INFINITY, 0, 0}); }, "an infinite background");
}

}  // namespace

int main(int argc, char** argv) {
    if (argc != 2) {
        std::fprintf(stderr, "usage: %s <fixtures .txt>\\n", argv[0]);
        return 2;
    }
    try {
        fixture_tests(argv[1]);
        analytic_tests();
        random_invariant_tests();
        contract_tests();
    } catch (const std::exception& e) {
        std::printf("FAIL unexpected exception: %s\\n", e.what());
        return 1;
    }
    std::printf("%d checks, %d failed (C++ standard %ld)\\n", checks, failures, static_cast<long>(__cplusplus));
    return failures == 0 ? 0 : 1;
}
`,y=`// Emission-absorption volume rendering along one ray: front-to-back RGB compositing over bins of
// constant density and emitted color. Standard C++17 (also builds as C++20), header-only, no
// dependencies beyond the standard library. Specification: ../SPEC.md
//
// The ray is split into bins [t_i, t_{i+1}). Bin i has extinction sigma_i >= 0 (per unit of t) and
// emits radiance c_i (RGB, any non-negative or HDR value). Behind the far edge is a background.
//
//   x_i     = sigma_i * (t_{i+1} - t_i)          optical thickness of bin i            (Eq. 1)
//   tau_i   = x_0 + ... + x_{i-1}                optical depth in front of bin i        (Eq. 2)
//   T_i     = exp(-tau_i)                        transmittance reaching bin i           (Eq. 3)
//   alpha_i = 1 - exp(-x_i)                      opacity of bin i                       (Eq. 4)
//   w_i     = T_i * alpha_i                      probability of stopping in bin i       (Eq. 5)
//   C       = sum_i w_i c_i + T_N c_bg           pixel radiance                         (Eq. 6)
//   A       = 1 - exp(-tau_N) = sum_i w_i        accumulated opacity                    (Eq. 7)
//
// Numerical choices (see SPEC.md, "Numerical contract"):
//   * alpha and A use -expm1(-x), which keeps full relative precision for thin bins and faint rays;
//     1 - exp(-x) loses about log10(1/x) digits.
//   * T comes from the summed optical depth rather than a running product of (1 - alpha), so it is
//     one rounding away from exp(-tau) however many bins came before.
//   * sigma = +infinity is a valid, fully opaque bin. Do not compile with -ffast-math, which assumes
//     no infinities and may reorder the sums.
#pragma once

#include <cmath>
#include <cstddef>
#include <optional>
#include <stdexcept>
#include <vector>

namespace nrn::volume {

struct Rgb {
    double r = 0.0, g = 0.0, b = 0.0;

    Rgb& operator+=(const Rgb& o) { r += o.r; g += o.g; b += o.b; return *this; }
    friend Rgb operator+(Rgb a, const Rgb& b) { return a += b; }
    friend Rgb operator*(double s, const Rgb& c) { return {s * c.r, s * c.g, s * c.b}; }
    bool finite() const { return std::isfinite(r) && std::isfinite(g) && std::isfinite(b); }
};

// Opacity of a slab of optical thickness x >= 0: 1 - e^{-x}, stable for tiny x, exactly 1 for x = inf.
inline double opacity_from_optical_thickness(double x) { return -std::expm1(-x); }

// Mean stopping position inside a constant-density bin, as a fraction of its width from the front:
// phi(x) = 1/x - 1/(e^x - 1). The closed form cancels badly for small x, so a series is used there.
inline double stopping_fraction(double x) {
    constexpr double series_below = 1e-3;  // truncation error < x^5/30240, below 1e-19 here
    if (x < series_below) return 0.5 - x / 12.0 + (x * x * x) / 720.0;
    return 1.0 / x - 1.0 / std::expm1(x);  // x = inf gives 0: the ray stops at the front edge
}

struct RayResult {
    Rgb color;                       // C, background included
    double opacity = 0.0;            // A: probability of stopping somewhere on [t_0, t_N)
    std::vector<double> alpha;       // alpha_i, size N
    std::vector<double> transmittance;  // T_0 .. T_N, size N + 1; T_N is the residual for the background
    std::vector<double> weight;      // w_i, size N
    double depth_weighted_midpoint = 0.0;  // sum w_i * (bin midpoint): an unnormalized moment
    double depth_weighted_exact = 0.0;     // the same moment, exact for constant density in each bin
    std::optional<double> depth_conditional_exact;  // depth_weighted_exact / A; empty when A = 0
};

// Composites one ray front to back. Throws std::invalid_argument when the inputs break the contract:
// edges must have N + 1 finite, strictly increasing values (N >= 1); sigma and emission must have N
// entries; every sigma must be >= 0 (NaN is rejected; +inf is allowed); colors must be finite.
inline RayResult render_ray(const std::vector<double>& edges, const std::vector<double>& sigma,
                            const std::vector<Rgb>& emission, const Rgb& background) {
    const std::size_t n = sigma.size();
    if (n == 0 || edges.size() != n + 1 || emission.size() != n)
        throw std::invalid_argument("need N >= 1 bins: N + 1 edges, N densities and N colors");
    for (std::size_t i = 0; i <= n; ++i)
        if (!std::isfinite(edges[i]) || (i > 0 && !(edges[i] > edges[i - 1])))
            throw std::invalid_argument("edges must be finite and strictly increasing");
    for (std::size_t i = 0; i < n; ++i) {
        if (!(sigma[i] >= 0.0)) throw std::invalid_argument("density must be >= 0");
        if (!emission[i].finite()) throw std::invalid_argument("emitted colors must be finite");
    }
    if (!background.finite()) throw std::invalid_argument("background must be finite");

    RayResult out;
    out.alpha.reserve(n);
    out.weight.reserve(n);
    out.transmittance.reserve(n + 1);

    double optical_depth = 0.0;  // tau_i, Eq. 2
    for (std::size_t i = 0; i < n; ++i) {
        const double t0 = edges[i];
        const double width = edges[i + 1] - t0;
        const double thickness = sigma[i] * width;                       // Eq. 1
        const double transmittance = std::exp(-optical_depth);           // Eq. 3
        const double alpha = opacity_from_optical_thickness(thickness);  // Eq. 4
        const double w = transmittance * alpha;                          // Eq. 5

        out.alpha.push_back(alpha);
        out.transmittance.push_back(transmittance);
        out.weight.push_back(w);
        out.color += w * emission[i];                                    // Eq. 6, foreground
        out.depth_weighted_midpoint += w * (t0 + 0.5 * width);
        out.depth_weighted_exact += w * (t0 + width * stopping_fraction(thickness));
        optical_depth += thickness;
    }
    const double residual = std::exp(-optical_depth);
    out.transmittance.push_back(residual);
    out.color += residual * background;                                  // Eq. 6, background
    out.opacity = opacity_from_optical_thickness(optical_depth);         // Eq. 7
    if (out.opacity > 0.0) out.depth_conditional_exact = out.depth_weighted_exact / out.opacity;
    return out;
}

}  // namespace nrn::volume
`,b=`"""Generates the shared numerical fixtures for the volume-rendering specification (../SPEC.md).

The expected values are computed here, independently of the TypeScript, C++ and (later) Python
implementations, with Python's standard-library \`decimal\` at 60 significant digits. Each input is
first converted to the exact binary64 value an implementation will read, so the expected values are
the true results for those inputs, rounded once to the nearest double at the end.

Run from anywhere with Python 3.9 or newer (standard library only):
    python3 -I implementations/volume-rendering/fixtures/generate_fixtures.py
It rewrites volume-rendering.v1.json (for TypeScript and Python) and volume-rendering.v1.txt (a
whitespace-separated form that the C++ tests read without a JSON library).
"""
import json
import math
from decimal import Decimal, getcontext
from fractions import Fraction
from pathlib import Path

getcontext().prec = 60
HERE = Path(__file__).resolve().parent
INF = float('inf')
SCHEMA = 'nrn.volume-rendering.fixtures/1'
TOLERANCE = {'rtol': 1e-12, 'atol': 1e-300}


def d(x):
    """The exact value of a binary64 number (or infinity) as a Decimal."""
    return Decimal('Infinity') if x == INF else Decimal(x)


def neg_expm1_neg(x):
    """1 - e^(-x), accurate for tiny x (where the 60-digit exp would round to 1) and for x = inf."""
    if x.is_infinite():
        return Decimal(1)
    if x < Decimal('1e-15'):
        return x - x * x / 2 + x * x * x / 6
    return 1 - (-x).exp()


def exp_neg(x):
    return Decimal(0) if x.is_infinite() else (-x).exp()


def stopping_fraction(x):
    """phi(x) = 1/x - 1/(e^x - 1): the mean stopping position inside a constant-density bin, as a fraction of its width."""
    if x.is_infinite():
        return Decimal(0)
    if x < Decimal('1e-12'):
        return Decimal('0.5') - x / 12 + x * x * x / 720
    return 1 / x - 1 / (x.exp() - 1)


def solve(edges, sigma, rgb, background):
    n = len(sigma)
    assert len(edges) == n + 1 and len(rgb) == n
    assert all(math.isfinite(e) for e in edges) and all(b > a for a, b in zip(edges, edges[1:]))
    assert all(s >= 0 for s in sigma)
    alphas, transmittances, weights = [], [], []
    optical_depth = Decimal(0)
    color = [Decimal(0)] * 3
    depth_mid = Decimal(0)
    depth_exact = Decimal(0)
    for i in range(n):
        t0, t1 = d(edges[i]), d(edges[i + 1])
        width = t1 - t0
        x = d(sigma[i]) * width if sigma[i] != INF else Decimal('Infinity')
        transmittance = exp_neg(optical_depth)
        alpha = neg_expm1_neg(x)
        weight = transmittance * alpha
        alphas.append(alpha)
        transmittances.append(transmittance)
        weights.append(weight)
        for c in range(3):
            color[c] += weight * d(rgb[i][c])
        depth_mid += weight * (t0 + width / 2)
        depth_exact += weight * (t0 + width * stopping_fraction(x))
        optical_depth += x
    residual = exp_neg(optical_depth)
    transmittances.append(residual)
    opacity = neg_expm1_neg(optical_depth)
    color = [color[c] + residual * d(background[c]) for c in range(3)]
    return {
        'alpha': alphas,
        'transmittance': transmittances,
        'weight': weights,
        'opacity': opacity,
        'color': color,
        'depthWeightedMidpoint': depth_mid,
        'depthWeightedExact': depth_exact,
        'depthConditionalExact': depth_exact / opacity if opacity > 0 else None,
    }


def to_float(value):
    if value is None:
        return None
    if isinstance(value, list):
        return [to_float(v) for v in value]
    return float(value)


def exact_halves_annotation():
    """Human-checkable exact values for the case built from densities ln 2 and ln 4 over unit bins."""
    alpha = [Fraction(1, 2), Fraction(3, 4), Fraction(0), Fraction(1, 2)]
    t = [Fraction(1)]
    for a in alpha:
        t.append(t[-1] * (1 - a))
    w = [t[i] * alpha[i] for i in range(4)]
    return {'alpha': [str(a) for a in alpha], 'transmittance': [str(x) for x in t], 'weight': [str(x) for x in w], 'opacity': str(1 - t[-1])}


def grey(*values):
    return [[v, v, v] for v in values]


LN2, LN4 = math.log(2), math.log(4)
CASES = [
    dict(id='exact-halves', kind='analytic-exact',
         note='Unit bins with densities ln 2, ln 4, 0, ln 2, so the opacities are 1/2, 3/4, 0, 1/2 and every weight is a simple fraction (see "exact").',
         edges=[1, 2, 3, 4, 5], sigma=[LN2, LN4, 0, LN2],
         rgb=[[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]], background=[0.25, 0.5, 0.75]),
    dict(id='module-ray-a', kind='module-worked-example',
         note='Volume rendering module, example "Opacity, weighted depth, and conditional depth", ray A (dense), black background.',
         edges=[2, 3, 4, 5], sigma=[0.5, 1, 2], rgb=grey(1, 0.5, 0.2), background=[0, 0, 0]),
    dict(id='module-ray-b', kind='module-worked-example',
         note='The same example, ray B (faint, first bin empty), in front of the white background of the "Black versus white background" example.',
         edges=[2, 3, 4, 5], sigma=[0, 0.2, 0.4], rgb=grey(1, 0.5, 0.2), background=[1, 1, 1]),
    *[dict(id=f'homogeneous-{n}-bins', kind='closed-form',
           note=f'Constant density 0.7 on [2, 6] split into {n} equal bins. Opacity is 1 - exp(-2.8) for every split, and the color is A c + (1 - A) c_bg.',
           edges=[2 + 4 * k / n if k < n else 6 for k in range(n + 1)], sigma=[0.7] * n,
           rgb=[[0.9, 0.6, 0.3]] * n, background=[0.1, 0.2, 0.3]) for n in (1, 4, 16)],
    dict(id='empty-ray', kind='edge-case', note='No material: zero opacity, the background exactly, and no conditional depth.',
         edges=[2, 3, 4, 5], sigma=[0, 0, 0], rgb=grey(0.3, 0.6, 0.9), background=[0.7, 0.7, 0.7]),
    dict(id='opaque-front', kind='edge-case', note='An infinitely dense first bin: the ray stops at its front edge, so the color is that bin\\'s color and the depth is 2.',
         edges=[2, 3, 4, 5], sigma=[INF, 1, 1], rgb=[[0.5, 0.25, 1], [1, 1, 1], [1, 1, 1]], background=[1, 1, 1]),
    dict(id='thin-bin', kind='edge-case', note='Optical thickness 1e-12: computing 1 - exp(-x) directly loses about four digits; the stable form keeps them.',
         edges=[0, 1], sigma=[1e-12], rgb=[[1, 1, 1]], background=[0, 0, 0]),
    dict(id='vanishing-ray', kind='edge-case', note='Optical thickness 1e-300: the opacity is tiny but the conditional depth is still the bin\\'s middle, 2.5.',
         edges=[2, 3], sigma=[1e-300], rgb=[[1, 1, 1]], background=[0, 0, 0]),
    dict(id='nonuniform-bins', kind='general', note='Unequal bin widths and distinct colors per channel.',
         edges=[0.5, 0.75, 1.5, 4.0], sigma=[3, 0.4, 1.2], rgb=[[0.9, 0.1, 0.2], [0.2, 0.8, 0.3], [0.1, 0.3, 0.95]], background=[0.05, 0.05, 0.1]),
    dict(id='hdr-radiance', kind='general', note='Emitted radiance above 1 (high dynamic range): compositing needs no [0, 1] range; only the early-termination bounds do.',
         edges=[1, 1.5, 2.5, 3], sigma=[0.8, 2.5, 0.3], rgb=[[4, 2, 0.5], [0.5, 6, 1], [10, 10, 10]], background=[0, 0, 0]),
    dict(id='deep-ray-64', kind='stress', note='64 bins with a repeating density pattern on [0, 8], to expose accumulated rounding.',
         edges=[8 * k / 64 for k in range(65)], sigma=[(0.25, 1.5, 0, 4.0)[k % 4] for k in range(64)],
         rgb=[[(k % 7) / 6, (k % 5) / 4, (k % 3) / 2] for k in range(64)], background=[0.2, 0.4, 0.6]),
]


def json_number(x):
    if x == INF:
        return 'inf'
    return x


def build():
    cases = []
    for case in CASES:
        expected = {k: to_float(v) for k, v in solve(case['edges'], case['sigma'], case['rgb'], case['background']).items()}
        entry = {k: case[k] for k in ('id', 'kind', 'note')}
        entry['input'] = {'edges': [float(e) for e in case['edges']], 'sigma': [json_number(float(s)) for s in case['sigma']],
                          'rgb': [[float(c) for c in rgb] for rgb in case['rgb']], 'background': [float(c) for c in case['background']]}
        entry['expected'] = expected
        if case['id'] == 'exact-halves':
            entry['exact'] = exact_halves_annotation()
        cases.append(entry)
    return {
        'schema': SCHEMA,
        'specification': 'implementations/volume-rendering/SPEC.md',
        'generator': 'implementations/volume-rendering/fixtures/generate_fixtures.py (Python standard library decimal, 60 significant digits)',
        'tolerance': TOLERANCE,
        'note': 'Densities written "inf" mean +infinity (a fully opaque bin). depthConditionalExact is null when the opacity is 0.',
        'cases': cases,
    }


def write_text(data, path):
    def nums(values):
        return ' '.join('nan' if v is None else ('inf' if v == 'inf' or v == INF else repr(float(v))) for v in values)
    lines = [f'# {SCHEMA}: generated by generate_fixtures.py; do not edit by hand.',
             f'# tolerance rtol {TOLERANCE["rtol"]!r} atol {TOLERANCE["atol"]!r}']
    for case in data['cases']:
        i, e = case['input'], case['expected']
        lines += [f'case {case["id"]}', f'edges {nums(i["edges"])}', f'sigma {nums(i["sigma"])}',
                  f'rgb {nums([c for rgb in i["rgb"] for c in rgb])}', f'background {nums(i["background"])}',
                  f'alpha {nums(e["alpha"])}', f'transmittance {nums(e["transmittance"])}', f'weight {nums(e["weight"])}',
                  f'opacity {nums([e["opacity"]])}', f'color {nums(e["color"])}',
                  f'depth_weighted_midpoint {nums([e["depthWeightedMidpoint"]])}',
                  f'depth_weighted_exact {nums([e["depthWeightedExact"]])}',
                  f'depth_conditional_exact {nums([e["depthConditionalExact"]])}', 'end']
    path.write_text('\\n'.join(lines) + '\\n', encoding='utf-8')


if __name__ == '__main__':
    data = build()
    (HERE / 'volume-rendering.v1.json').write_text(json.dumps(data, indent=2, allow_nan=False) + '\\n', encoding='utf-8')
    write_text(data, HERE / 'volume-rendering.v1.txt')
    print(f'wrote {len(data["cases"])} cases')
`,x=`{
  "schema": "nrn.volume-rendering.fixtures/1",
  "specification": "implementations/volume-rendering/SPEC.md",
  "generator": "implementations/volume-rendering/fixtures/generate_fixtures.py (Python standard library decimal, 60 significant digits)",
  "tolerance": {
    "rtol": 1e-12,
    "atol": 1e-300
  },
  "note": "Densities written \\"inf\\" mean +infinity (a fully opaque bin). depthConditionalExact is null when the opacity is 0.",
  "cases": [
    {
      "id": "exact-halves",
      "kind": "analytic-exact",
      "note": "Unit bins with densities ln 2, ln 4, 0, ln 2, so the opacities are 1/2, 3/4, 0, 1/2 and every weight is a simple fraction (see \\"exact\\").",
      "input": {
        "edges": [
          1.0,
          2.0,
          3.0,
          4.0,
          5.0
        ],
        "sigma": [
          0.6931471805599453,
          1.3862943611198906,
          0.0,
          0.6931471805599453
        ],
        "rgb": [
          [
            1.0,
            0.0,
            0.0
          ],
          [
            0.0,
            1.0,
            0.0
          ],
          [
            0.0,
            0.0,
            1.0
          ],
          [
            1.0,
            1.0,
            1.0
          ]
        ],
        "background": [
          0.25,
          0.5,
          0.75
        ]
      },
      "expected": {
        "alpha": [
          0.5,
          0.75,
          0.0,
          0.5
        ],
        "transmittance": [
          1.0,
          0.5,
          0.125,
          0.125,
          0.0625
        ],
        "weight": [
          0.5,
          0.375,
          0.0,
          0.0625
        ],
        "opacity": 0.9375,
        "color": [
          0.578125,
          0.46875,
          0.10937500000000001
        ],
        "depthWeightedMidpoint": 1.96875,
        "depthWeightedExact": 1.8945212806667227,
        "depthConditionalExact": 2.0208226993778373
      },
      "exact": {
        "alpha": [
          "1/2",
          "3/4",
          "0",
          "1/2"
        ],
        "transmittance": [
          "1",
          "1/2",
          "1/8",
          "1/8",
          "1/16"
        ],
        "weight": [
          "1/2",
          "3/8",
          "0",
          "1/16"
        ],
        "opacity": "15/16"
      }
    },
    {
      "id": "module-ray-a",
      "kind": "module-worked-example",
      "note": "Volume rendering module, example \\"Opacity, weighted depth, and conditional depth\\", ray A (dense), black background.",
      "input": {
        "edges": [
          2.0,
          3.0,
          4.0,
          5.0
        ],
        "sigma": [
          0.5,
          1.0,
          2.0
        ],
        "rgb": [
          [
            1.0,
            1.0,
            1.0
          ],
          [
            0.5,
            0.5,
            0.5
          ],
          [
            0.2,
            0.2,
            0.2
          ]
        ],
        "background": [
          0.0,
          0.0,
          0.0
        ]
      },
      "expected": {
        "alpha": [
          0.3934693402873666,
          0.6321205588285577,
          0.8646647167633873
        ],
        "transmittance": [
          1.0,
          0.6065306597126334,
          0.22313016014842982,
          0.0301973834223185
        ],
        "weight": [
          0.3934693402873666,
          0.3834004995642036,
          0.19293277672611134
        ],
        "opacity": 0.9698026165776815,
        "color": [
          0.6237561454146906,
          0.6237561454146906,
          0.6237561454146906
        ],
        "depthWeightedMidpoint": 3.19377259446063,
        "depthWeightedExact": 3.1158186513904,
        "depthConditionalExact": 3.2128379508664913
      }
    },
    {
      "id": "module-ray-b",
      "kind": "module-worked-example",
      "note": "The same example, ray B (faint, first bin empty), in front of the white background of the \\"Black versus white background\\" example.",
      "input": {
        "edges": [
          2.0,
          3.0,
          4.0,
          5.0
        ],
        "sigma": [
          0.0,
          0.2,
          0.4
        ],
        "rgb": [
          [
            1.0,
            1.0,
            1.0
          ],
          [
            0.5,
            0.5,
            0.5
          ],
          [
            0.2,
            0.2,
            0.2
          ]
        ],
        "background": [
          1.0,
          1.0,
          1.0
        ]
      },
      "expected": {
        "alpha": [
          0.0,
          0.18126924692201815,
          0.32967995396436073
        ],
        "transmittance": [
          1.0,
          1.0,
          0.8187307530779818,
          0.5488116360940264
        ],
        "weight": [
          0.0,
          0.18126924692201815,
          0.26991911698395543
        ],
        "opacity": 0.4511883639059736,
        "color": [
          0.6934300829518266,
          0.6934300829518266,
          0.6934300829518266
        ],
        "depthWeightedMidpoint": 1.849078390654863,
        "depthWeightedExact": 1.8370858465998472,
        "depthConditionalExact": 4.071660516011647
      }
    },
    {
      "id": "homogeneous-1-bins",
      "kind": "closed-form",
      "note": "Constant density 0.7 on [2, 6] split into 1 equal bins. Opacity is 1 - exp(-2.8) for every split, and the color is A c + (1 - A) c_bg.",
      "input": {
        "edges": [
          2.0,
          6.0
        ],
        "sigma": [
          0.7
        ],
        "rgb": [
          [
            0.9,
            0.6,
            0.3
          ]
        ],
        "background": [
          0.1,
          0.2,
          0.3
        ]
      },
      "expected": {
        "alpha": [
          0.9391899373747821
        ],
        "transmittance": [
          1.0,
          0.06081006262521797
        ],
        "weight": [
          0.9391899373747821
        ],
        "opacity": 0.9391899373747821,
        "color": [
          0.8513519498998257,
          0.5756759749499127,
          0.3
        ],
        "depthWeightedMidpoint": 3.7567597494991283,
        "depthWeightedExact": 2.9768395347840952,
        "depthConditionalExact": 3.1695820156516357
      }
    },
    {
      "id": "homogeneous-4-bins",
      "kind": "closed-form",
      "note": "Constant density 0.7 on [2, 6] split into 4 equal bins. Opacity is 1 - exp(-2.8) for every split, and the color is A c + (1 - A) c_bg.",
      "input": {
        "edges": [
          2.0,
          3.0,
          4.0,
          5.0,
          6.0
        ],
        "sigma": [
          0.7,
          0.7,
          0.7,
          0.7
        ],
        "rgb": [
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ]
        ],
        "background": [
          0.1,
          0.2,
          0.3
        ]
      },
      "expected": {
        "alpha": [
          0.5034146962085905,
          0.5034146962085905,
          0.5034146962085905,
          0.5034146962085905
        ],
        "transmittance": [
          1.0,
          0.4965853037914095,
          0.2465969639416065,
          0.12245642825298193,
          0.06081006262521797
        ],
        "weight": [
          0.5034146962085905,
          0.24998833984980304,
          0.12414053568862457,
          0.061646365627763954
        ],
        "opacity": 0.9391899373747821,
        "color": [
          0.8513519498998257,
          0.5756759749499127,
          0.3
        ],
        "depthWeightedMidpoint": 3.0311833515472992,
        "depthWeightedExact": 2.9768395347840952,
        "depthConditionalExact": 3.1695820156516357
      }
    },
    {
      "id": "homogeneous-16-bins",
      "kind": "closed-form",
      "note": "Constant density 0.7 on [2, 6] split into 16 equal bins. Opacity is 1 - exp(-2.8) for every split, and the color is A c + (1 - A) c_bg.",
      "input": {
        "edges": [
          2.0,
          2.25,
          2.5,
          2.75,
          3.0,
          3.25,
          3.5,
          3.75,
          4.0,
          4.25,
          4.5,
          4.75,
          5.0,
          5.25,
          5.5,
          5.75,
          6.0
        ],
        "sigma": [
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7,
          0.7
        ],
        "rgb": [
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ],
          [
            0.9,
            0.6,
            0.3
          ]
        ],
        "background": [
          0.1,
          0.2,
          0.3
        ]
      },
      "expected": {
        "alpha": [
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264,
          0.16054297923079264
        ],
        "transmittance": [
          1.0,
          0.8394570207692074,
          0.7046880897187134,
          0.5915553643668151,
          0.4965853037914095,
          0.41686201967850844,
          0.3499377491111554,
          0.2937577003235328,
          0.2465969639416065,
          0.20700755268115265,
          0.17377394345044514,
          0.1458757568562274,
          0.12245642825298193,
          0.1027969084352864,
          0.08629358649937052,
          0.07243975703425147,
          0.06081006262521797
        ],
        "weight": [
          0.16054297923079264,
          0.13476893105049392,
          0.11313272535189835,
          0.09497006057540557,
          0.07972328411290111,
          0.06692427056735305,
          0.05618004878762254,
          0.04716073638192634,
          0.03958941126045385,
          0.0332336092307075,
          0.02789818659421775,
          0.02341932860324547,
          0.019659519817695526,
          0.016503321935915877,
          0.013853829465119049,
          0.0116296944090335
        ],
        "opacity": 0.9391899373747821,
        "color": [
          0.8513519498998257,
          0.5756759749499127,
          0.3
        ],
        "depthWeightedMidpoint": 2.9802619183045103,
        "depthWeightedExact": 2.9768395347840952,
        "depthConditionalExact": 3.1695820156516357
      }
    },
    {
      "id": "empty-ray",
      "kind": "edge-case",
      "note": "No material: zero opacity, the background exactly, and no conditional depth.",
      "input": {
        "edges": [
          2.0,
          3.0,
          4.0,
          5.0
        ],
        "sigma": [
          0.0,
          0.0,
          0.0
        ],
        "rgb": [
          [
            0.3,
            0.3,
            0.3
          ],
          [
            0.6,
            0.6,
            0.6
          ],
          [
            0.9,
            0.9,
            0.9
          ]
        ],
        "background": [
          0.7,
          0.7,
          0.7
        ]
      },
      "expected": {
        "alpha": [
          0.0,
          0.0,
          0.0
        ],
        "transmittance": [
          1.0,
          1.0,
          1.0,
          1.0
        ],
        "weight": [
          0.0,
          0.0,
          0.0
        ],
        "opacity": 0.0,
        "color": [
          0.7,
          0.7,
          0.7
        ],
        "depthWeightedMidpoint": 0.0,
        "depthWeightedExact": 0.0,
        "depthConditionalExact": null
      }
    },
    {
      "id": "opaque-front",
      "kind": "edge-case",
      "note": "An infinitely dense first bin: the ray stops at its front edge, so the color is that bin's color and the depth is 2.",
      "input": {
        "edges": [
          2.0,
          3.0,
          4.0,
          5.0
        ],
        "sigma": [
          "inf",
          1.0,
          1.0
        ],
        "rgb": [
          [
            0.5,
            0.25,
            1.0
          ],
          [
            1.0,
            1.0,
            1.0
          ],
          [
            1.0,
            1.0,
            1.0
          ]
        ],
        "background": [
          1.0,
          1.0,
          1.0
        ]
      },
      "expected": {
        "alpha": [
          1.0,
          0.6321205588285577,
          0.6321205588285577
        ],
        "transmittance": [
          1.0,
          0.0,
          0.0,
          0.0
        ],
        "weight": [
          1.0,
          0.0,
          0.0
        ],
        "opacity": 1.0,
        "color": [
          0.5,
          0.25,
          1.0
        ],
        "depthWeightedMidpoint": 2.5,
        "depthWeightedExact": 2.0,
        "depthConditionalExact": 2.0
      }
    },
    {
      "id": "thin-bin",
      "kind": "edge-case",
      "note": "Optical thickness 1e-12: computing 1 - exp(-x) directly loses about four digits; the stable form keeps them.",
      "input": {
        "edges": [
          0.0,
          1.0
        ],
        "sigma": [
          1e-12
        ],
        "rgb": [
          [
            1.0,
            1.0,
            1.0
          ]
        ],
        "background": [
          0.0,
          0.0,
          0.0
        ]
      },
      "expected": {
        "alpha": [
          9.999999999995e-13
        ],
        "transmittance": [
          1.0,
          0.999999999999
        ],
        "weight": [
          9.999999999995e-13
        ],
        "opacity": 9.999999999995e-13,
        "color": [
          9.999999999995e-13,
          9.999999999995e-13,
          9.999999999995e-13
        ],
        "depthWeightedMidpoint": 4.9999999999975e-13,
        "depthWeightedExact": 4.999999999996667e-13,
        "depthConditionalExact": 0.4999999999999167
      }
    },
    {
      "id": "vanishing-ray",
      "kind": "edge-case",
      "note": "Optical thickness 1e-300: the opacity is tiny but the conditional depth is still the bin's middle, 2.5.",
      "input": {
        "edges": [
          2.0,
          3.0
        ],
        "sigma": [
          1e-300
        ],
        "rgb": [
          [
            1.0,
            1.0,
            1.0
          ]
        ],
        "background": [
          0.0,
          0.0,
          0.0
        ]
      },
      "expected": {
        "alpha": [
          1e-300
        ],
        "transmittance": [
          1.0,
          1.0
        ],
        "weight": [
          1e-300
        ],
        "opacity": 1e-300,
        "color": [
          1e-300,
          1e-300,
          1e-300
        ],
        "depthWeightedMidpoint": 2.5e-300,
        "depthWeightedExact": 2.5e-300,
        "depthConditionalExact": 2.5
      }
    },
    {
      "id": "nonuniform-bins",
      "kind": "general",
      "note": "Unequal bin widths and distinct colors per channel.",
      "input": {
        "edges": [
          0.5,
          0.75,
          1.5,
          4.0
        ],
        "sigma": [
          3.0,
          0.4,
          1.2
        ],
        "rgb": [
          [
            0.9,
            0.1,
            0.2
          ],
          [
            0.2,
            0.8,
            0.3
          ],
          [
            0.1,
            0.3,
            0.95
          ]
        ],
        "background": [
          0.05,
          0.05,
          0.1
        ]
      },
      "expected": {
        "alpha": [
          0.5276334472589853,
          0.2591817793182821,
          0.950212931632136
        ],
        "transmittance": [
          1.0,
          0.4723665527410147,
          0.3499377491111553,
          0.017422374639493515
        ],
        "weight": [
          0.5276334472589853,
          0.12242880362985936,
          0.33251537447166185
        ],
        "opacity": 0.9825776253605065,
        "color": [
          0.5334785194381995,
          0.2513321187032592,
          0.45988717375278293
        ],
        "depthWeightedMidpoint": 1.3819205884175276,
        "depthWeightedExact": 1.189356471662721,
        "depthConditionalExact": 1.2104453032159648
      }
    },
    {
      "id": "hdr-radiance",
      "kind": "general",
      "note": "Emitted radiance above 1 (high dynamic range): compositing needs no [0, 1] range; only the early-termination bounds do.",
      "input": {
        "edges": [
          1.0,
          1.5,
          2.5,
          3.0
        ],
        "sigma": [
          0.8,
          2.5,
          0.3
        ],
        "rgb": [
          [
            4.0,
            2.0,
            0.5
          ],
          [
            0.5,
            6.0,
            1.0
          ],
          [
            10.0,
            10.0,
            10.0
          ]
        ],
        "background": [
          0.0,
          0.0,
          0.0
        ]
      },
      "expected": {
        "alpha": [
          0.32967995396436073,
          0.9179150013761012,
          0.1392920235749422
        ],
        "transmittance": [
          1.0,
          0.6703200460356393,
          0.05502322005640723,
          0.04735892439114092
        ],
        "weight": [
          0.32967995396436073,
          0.6152968259792321,
          0.007664295665266307
        ],
        "opacity": 0.9526410756088591,
        "color": [
          1.7030111854997219,
          4.427783820456777,
          0.8567797596140755
        ],
        "depthWeightedMidpoint": 1.6637704074933974,
        "depthWeightedExact": 1.5416895518912752,
        "depthConditionalExact": 1.618332015450771
      }
    },
    {
      "id": "deep-ray-64",
      "kind": "stress",
      "note": "64 bins with a repeating density pattern on [0, 8], to expose accumulated rounding.",
      "input": {
        "edges": [
          0.0,
          0.125,
          0.25,
          0.375,
          0.5,
          0.625,
          0.75,
          0.875,
          1.0,
          1.125,
          1.25,
          1.375,
          1.5,
          1.625,
          1.75,
          1.875,
          2.0,
          2.125,
          2.25,
          2.375,
          2.5,
          2.625,
          2.75,
          2.875,
          3.0,
          3.125,
          3.25,
          3.375,
          3.5,
          3.625,
          3.75,
          3.875,
          4.0,
          4.125,
          4.25,
          4.375,
          4.5,
          4.625,
          4.75,
          4.875,
          5.0,
          5.125,
          5.25,
          5.375,
          5.5,
          5.625,
          5.75,
          5.875,
          6.0,
          6.125,
          6.25,
          6.375,
          6.5,
          6.625,
          6.75,
          6.875,
          7.0,
          7.125,
          7.25,
          7.375,
          7.5,
          7.625,
          7.75,
          7.875,
          8.0
        ],
        "sigma": [
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0,
          0.25,
          1.5,
          0.0,
          4.0
        ],
        "rgb": [
          [
            0.0,
            0.0,
            0.0
          ],
          [
            0.16666666666666666,
            0.25,
            0.5
          ],
          [
            0.3333333333333333,
            0.5,
            1.0
          ],
          [
            0.5,
            0.75,
            0.0
          ],
          [
            0.6666666666666666,
            1.0,
            0.5
          ],
          [
            0.8333333333333334,
            0.0,
            1.0
          ],
          [
            1.0,
            0.25,
            0.0
          ],
          [
            0.0,
            0.5,
            0.5
          ],
          [
            0.16666666666666666,
            0.75,
            1.0
          ],
          [
            0.3333333333333333,
            1.0,
            0.0
          ],
          [
            0.5,
            0.0,
            0.5
          ],
          [
            0.6666666666666666,
            0.25,
            1.0
          ],
          [
            0.8333333333333334,
            0.5,
            0.0
          ],
          [
            1.0,
            0.75,
            0.5
          ],
          [
            0.0,
            1.0,
            1.0
          ],
          [
            0.16666666666666666,
            0.0,
            0.0
          ],
          [
            0.3333333333333333,
            0.25,
            0.5
          ],
          [
            0.5,
            0.5,
            1.0
          ],
          [
            0.6666666666666666,
            0.75,
            0.0
          ],
          [
            0.8333333333333334,
            1.0,
            0.5
          ],
          [
            1.0,
            0.0,
            1.0
          ],
          [
            0.0,
            0.25,
            0.0
          ],
          [
            0.16666666666666666,
            0.5,
            0.5
          ],
          [
            0.3333333333333333,
            0.75,
            1.0
          ],
          [
            0.5,
            1.0,
            0.0
          ],
          [
            0.6666666666666666,
            0.0,
            0.5
          ],
          [
            0.8333333333333334,
            0.25,
            1.0
          ],
          [
            1.0,
            0.5,
            0.0
          ],
          [
            0.0,
            0.75,
            0.5
          ],
          [
            0.16666666666666666,
            1.0,
            1.0
          ],
          [
            0.3333333333333333,
            0.0,
            0.0
          ],
          [
            0.5,
            0.25,
            0.5
          ],
          [
            0.6666666666666666,
            0.5,
            1.0
          ],
          [
            0.8333333333333334,
            0.75,
            0.0
          ],
          [
            1.0,
            1.0,
            0.5
          ],
          [
            0.0,
            0.0,
            1.0
          ],
          [
            0.16666666666666666,
            0.25,
            0.0
          ],
          [
            0.3333333333333333,
            0.5,
            0.5
          ],
          [
            0.5,
            0.75,
            1.0
          ],
          [
            0.6666666666666666,
            1.0,
            0.0
          ],
          [
            0.8333333333333334,
            0.0,
            0.5
          ],
          [
            1.0,
            0.25,
            1.0
          ],
          [
            0.0,
            0.5,
            0.0
          ],
          [
            0.16666666666666666,
            0.75,
            0.5
          ],
          [
            0.3333333333333333,
            1.0,
            1.0
          ],
          [
            0.5,
            0.0,
            0.0
          ],
          [
            0.6666666666666666,
            0.25,
            0.5
          ],
          [
            0.8333333333333334,
            0.5,
            1.0
          ],
          [
            1.0,
            0.75,
            0.0
          ],
          [
            0.0,
            1.0,
            0.5
          ],
          [
            0.16666666666666666,
            0.0,
            1.0
          ],
          [
            0.3333333333333333,
            0.25,
            0.0
          ],
          [
            0.5,
            0.5,
            0.5
          ],
          [
            0.6666666666666666,
            0.75,
            1.0
          ],
          [
            0.8333333333333334,
            1.0,
            0.0
          ],
          [
            1.0,
            0.0,
            0.5
          ],
          [
            0.0,
            0.25,
            1.0
          ],
          [
            0.16666666666666666,
            0.5,
            0.0
          ],
          [
            0.3333333333333333,
            0.75,
            0.5
          ],
          [
            0.5,
            1.0,
            1.0
          ],
          [
            0.6666666666666666,
            0.0,
            0.0
          ],
          [
            0.8333333333333334,
            0.25,
            0.5
          ],
          [
            1.0,
            0.5,
            1.0
          ],
          [
            0.0,
            0.75,
            0.0
          ]
        ],
        "background": [
          0.2,
          0.4,
          0.6
        ]
      },
      "expected": {
        "alpha": [
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666,
          0.03076676552365592,
          0.17097088181959966,
          0.0,
          0.3934693402873666
        ],
        "transmittance": [
          1.0,
          0.9692332344763441,
          0.8035225736890608,
          0.8035225736890608,
          0.4873610767136191,
          0.4723665527410147,
          0.391605626676799,
          0.391605626676799,
          0.23752081909545814,
          0.23021307174736147,
          0.19085333986431632,
          0.19085333986431632,
          0.11575840213626322,
          0.11219689052034373,
          0.09301448921066349,
          0.09301448921066349,
          0.05641613950377735,
          0.05468039736791477,
          0.045331641611676264,
          0.045331641611676264,
          0.02749503049258667,
          0.026649097336355485,
          0.022092877665062443,
          0.022092877665062443,
          0.013400007665140828,
          0.012987732771292249,
          0.010767208646547101,
          0.010767208646547101,
          0.006530642163653784,
          0.006329715427485747,
          0.005247518399181385,
          0.005247518399181385,
          0.003182780796509667,
          0.0030848569260302594,
          0.0025574362170995664,
          0.0025574362170995664,
          0.0015511634759303816,
          0.0015034391929775724,
          0.0012463948683920495,
          0.0012463948683920495,
          0.0007559767017882707,
          0.0007327177438630043,
          0.0006074443450698789,
          0.0006074443450698789,
          0.0003684336193539422,
          0.0003570981085762476,
          0.0002960447300568554,
          0.0002960447300568554,
          0.00017956020542583297,
          0.00017403571868811687,
          0.00014428067839590176,
          0.00014428067839590176,
          8.751065505125259e-05,
          8.481823524646916e-05,
          7.031678677199808e-05,
          7.031678677199808e-05,
          4.264928706969257e-05,
          4.133710645466825e-05,
          3.4269664912242954e-05,
          3.4269664912242954e-05,
          2.0785602467353605e-05,
          2.014609670997261e-05,
          1.670170079024566e-05,
          1.670170079024566e-05,
          1.013009359863071e-05
        ],
        "weight": [
          0.03076676552365592,
          0.16571066078728336,
          0.0,
          0.3161614969754416,
          0.014994523972604404,
          0.08076092606421571,
          0.0,
          0.15408480758134085,
          0.0073077473480966555,
          0.03935973188304515,
          0.0,
          0.0750949377280531,
          0.0035615116159194806,
          0.01918240130968025,
          0.0,
          0.036598349706886135,
          0.0017357421358625796,
          0.009348755756238504,
          0.0,
          0.017836611119089595,
          0.0008459331562311838,
          0.004556219671293042,
          0.0,
          0.008692869999921615,
          0.00041227489384857986,
          0.0022205241247451484,
          0.0,
          0.004236566482893316,
          0.0002009267361680369,
          0.0010821970283043623,
          0.0,
          0.0020647376026717173,
          9.792387047940774e-05,
          0.0005274207089306929,
          0.0,
          0.0010062727411691847,
          4.772428295280914e-05,
          0.00025704432458552285,
          0.0,
          0.0004904181666037789,
          2.325895792526648e-05,
          0.00012527339879312539,
          0.0,
          0.0002390107257159367,
          1.1335510777694636e-05,
          6.105337851939218e-05,
          0.0,
          0.0001164845246310224,
          5.524486737716092e-06,
          2.975504029221512e-05,
          0.0,
          5.6770023344649165e-05,
          2.692419804783424e-06,
          1.4501448474471082e-05,
          0.0,
          2.766749970230551e-05,
          1.3121806150243215e-06,
          7.067441542425296e-06,
          0.0,
          1.3484062444889349e-05,
          6.395057573809922e-07,
          3.444395919726953e-06,
          0.0,
          6.571607191614949e-06
        ],
        "opacity": 0.9999898699064014,
        "color": [
          0.38796129110988975,
          0.486693869784634,
          0.373832937241301
        ],
        "depthWeightedMidpoint": 0.809437398524604,
        "depthWeightedExact": 0.8055880748799922,
        "depthConditionalExact": 0.805596235645262
      }
    }
  ]
}
`,S=`# nrn.volume-rendering.fixtures/1: generated by generate_fixtures.py; do not edit by hand.
# tolerance rtol 1e-12 atol 1e-300
case exact-halves
edges 1.0 2.0 3.0 4.0 5.0
sigma 0.6931471805599453 1.3862943611198906 0.0 0.6931471805599453
rgb 1.0 0.0 0.0 0.0 1.0 0.0 0.0 0.0 1.0 1.0 1.0 1.0
background 0.25 0.5 0.75
alpha 0.5 0.75 0.0 0.5
transmittance 1.0 0.5 0.125 0.125 0.0625
weight 0.5 0.375 0.0 0.0625
opacity 0.9375
color 0.578125 0.46875 0.10937500000000001
depth_weighted_midpoint 1.96875
depth_weighted_exact 1.8945212806667227
depth_conditional_exact 2.0208226993778373
end
case module-ray-a
edges 2.0 3.0 4.0 5.0
sigma 0.5 1.0 2.0
rgb 1.0 1.0 1.0 0.5 0.5 0.5 0.2 0.2 0.2
background 0.0 0.0 0.0
alpha 0.3934693402873666 0.6321205588285577 0.8646647167633873
transmittance 1.0 0.6065306597126334 0.22313016014842982 0.0301973834223185
weight 0.3934693402873666 0.3834004995642036 0.19293277672611134
opacity 0.9698026165776815
color 0.6237561454146906 0.6237561454146906 0.6237561454146906
depth_weighted_midpoint 3.19377259446063
depth_weighted_exact 3.1158186513904
depth_conditional_exact 3.2128379508664913
end
case module-ray-b
edges 2.0 3.0 4.0 5.0
sigma 0.0 0.2 0.4
rgb 1.0 1.0 1.0 0.5 0.5 0.5 0.2 0.2 0.2
background 1.0 1.0 1.0
alpha 0.0 0.18126924692201815 0.32967995396436073
transmittance 1.0 1.0 0.8187307530779818 0.5488116360940264
weight 0.0 0.18126924692201815 0.26991911698395543
opacity 0.4511883639059736
color 0.6934300829518266 0.6934300829518266 0.6934300829518266
depth_weighted_midpoint 1.849078390654863
depth_weighted_exact 1.8370858465998472
depth_conditional_exact 4.071660516011647
end
case homogeneous-1-bins
edges 2.0 6.0
sigma 0.7
rgb 0.9 0.6 0.3
background 0.1 0.2 0.3
alpha 0.9391899373747821
transmittance 1.0 0.06081006262521797
weight 0.9391899373747821
opacity 0.9391899373747821
color 0.8513519498998257 0.5756759749499127 0.3
depth_weighted_midpoint 3.7567597494991283
depth_weighted_exact 2.9768395347840952
depth_conditional_exact 3.1695820156516357
end
case homogeneous-4-bins
edges 2.0 3.0 4.0 5.0 6.0
sigma 0.7 0.7 0.7 0.7
rgb 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3
background 0.1 0.2 0.3
alpha 0.5034146962085905 0.5034146962085905 0.5034146962085905 0.5034146962085905
transmittance 1.0 0.4965853037914095 0.2465969639416065 0.12245642825298193 0.06081006262521797
weight 0.5034146962085905 0.24998833984980304 0.12414053568862457 0.061646365627763954
opacity 0.9391899373747821
color 0.8513519498998257 0.5756759749499127 0.3
depth_weighted_midpoint 3.0311833515472992
depth_weighted_exact 2.9768395347840952
depth_conditional_exact 3.1695820156516357
end
case homogeneous-16-bins
edges 2.0 2.25 2.5 2.75 3.0 3.25 3.5 3.75 4.0 4.25 4.5 4.75 5.0 5.25 5.5 5.75 6.0
sigma 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7 0.7
rgb 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3 0.9 0.6 0.3
background 0.1 0.2 0.3
alpha 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264 0.16054297923079264
transmittance 1.0 0.8394570207692074 0.7046880897187134 0.5915553643668151 0.4965853037914095 0.41686201967850844 0.3499377491111554 0.2937577003235328 0.2465969639416065 0.20700755268115265 0.17377394345044514 0.1458757568562274 0.12245642825298193 0.1027969084352864 0.08629358649937052 0.07243975703425147 0.06081006262521797
weight 0.16054297923079264 0.13476893105049392 0.11313272535189835 0.09497006057540557 0.07972328411290111 0.06692427056735305 0.05618004878762254 0.04716073638192634 0.03958941126045385 0.0332336092307075 0.02789818659421775 0.02341932860324547 0.019659519817695526 0.016503321935915877 0.013853829465119049 0.0116296944090335
opacity 0.9391899373747821
color 0.8513519498998257 0.5756759749499127 0.3
depth_weighted_midpoint 2.9802619183045103
depth_weighted_exact 2.9768395347840952
depth_conditional_exact 3.1695820156516357
end
case empty-ray
edges 2.0 3.0 4.0 5.0
sigma 0.0 0.0 0.0
rgb 0.3 0.3 0.3 0.6 0.6 0.6 0.9 0.9 0.9
background 0.7 0.7 0.7
alpha 0.0 0.0 0.0
transmittance 1.0 1.0 1.0 1.0
weight 0.0 0.0 0.0
opacity 0.0
color 0.7 0.7 0.7
depth_weighted_midpoint 0.0
depth_weighted_exact 0.0
depth_conditional_exact nan
end
case opaque-front
edges 2.0 3.0 4.0 5.0
sigma inf 1.0 1.0
rgb 0.5 0.25 1.0 1.0 1.0 1.0 1.0 1.0 1.0
background 1.0 1.0 1.0
alpha 1.0 0.6321205588285577 0.6321205588285577
transmittance 1.0 0.0 0.0 0.0
weight 1.0 0.0 0.0
opacity 1.0
color 0.5 0.25 1.0
depth_weighted_midpoint 2.5
depth_weighted_exact 2.0
depth_conditional_exact 2.0
end
case thin-bin
edges 0.0 1.0
sigma 1e-12
rgb 1.0 1.0 1.0
background 0.0 0.0 0.0
alpha 9.999999999995e-13
transmittance 1.0 0.999999999999
weight 9.999999999995e-13
opacity 9.999999999995e-13
color 9.999999999995e-13 9.999999999995e-13 9.999999999995e-13
depth_weighted_midpoint 4.9999999999975e-13
depth_weighted_exact 4.999999999996667e-13
depth_conditional_exact 0.4999999999999167
end
case vanishing-ray
edges 2.0 3.0
sigma 1e-300
rgb 1.0 1.0 1.0
background 0.0 0.0 0.0
alpha 1e-300
transmittance 1.0 1.0
weight 1e-300
opacity 1e-300
color 1e-300 1e-300 1e-300
depth_weighted_midpoint 2.5e-300
depth_weighted_exact 2.5e-300
depth_conditional_exact 2.5
end
case nonuniform-bins
edges 0.5 0.75 1.5 4.0
sigma 3.0 0.4 1.2
rgb 0.9 0.1 0.2 0.2 0.8 0.3 0.1 0.3 0.95
background 0.05 0.05 0.1
alpha 0.5276334472589853 0.2591817793182821 0.950212931632136
transmittance 1.0 0.4723665527410147 0.3499377491111553 0.017422374639493515
weight 0.5276334472589853 0.12242880362985936 0.33251537447166185
opacity 0.9825776253605065
color 0.5334785194381995 0.2513321187032592 0.45988717375278293
depth_weighted_midpoint 1.3819205884175276
depth_weighted_exact 1.189356471662721
depth_conditional_exact 1.2104453032159648
end
case hdr-radiance
edges 1.0 1.5 2.5 3.0
sigma 0.8 2.5 0.3
rgb 4.0 2.0 0.5 0.5 6.0 1.0 10.0 10.0 10.0
background 0.0 0.0 0.0
alpha 0.32967995396436073 0.9179150013761012 0.1392920235749422
transmittance 1.0 0.6703200460356393 0.05502322005640723 0.04735892439114092
weight 0.32967995396436073 0.6152968259792321 0.007664295665266307
opacity 0.9526410756088591
color 1.7030111854997219 4.427783820456777 0.8567797596140755
depth_weighted_midpoint 1.6637704074933974
depth_weighted_exact 1.5416895518912752
depth_conditional_exact 1.618332015450771
end
case deep-ray-64
edges 0.0 0.125 0.25 0.375 0.5 0.625 0.75 0.875 1.0 1.125 1.25 1.375 1.5 1.625 1.75 1.875 2.0 2.125 2.25 2.375 2.5 2.625 2.75 2.875 3.0 3.125 3.25 3.375 3.5 3.625 3.75 3.875 4.0 4.125 4.25 4.375 4.5 4.625 4.75 4.875 5.0 5.125 5.25 5.375 5.5 5.625 5.75 5.875 6.0 6.125 6.25 6.375 6.5 6.625 6.75 6.875 7.0 7.125 7.25 7.375 7.5 7.625 7.75 7.875 8.0
sigma 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0 0.25 1.5 0.0 4.0
rgb 0.0 0.0 0.0 0.16666666666666666 0.25 0.5 0.3333333333333333 0.5 1.0 0.5 0.75 0.0 0.6666666666666666 1.0 0.5 0.8333333333333334 0.0 1.0 1.0 0.25 0.0 0.0 0.5 0.5 0.16666666666666666 0.75 1.0 0.3333333333333333 1.0 0.0 0.5 0.0 0.5 0.6666666666666666 0.25 1.0 0.8333333333333334 0.5 0.0 1.0 0.75 0.5 0.0 1.0 1.0 0.16666666666666666 0.0 0.0 0.3333333333333333 0.25 0.5 0.5 0.5 1.0 0.6666666666666666 0.75 0.0 0.8333333333333334 1.0 0.5 1.0 0.0 1.0 0.0 0.25 0.0 0.16666666666666666 0.5 0.5 0.3333333333333333 0.75 1.0 0.5 1.0 0.0 0.6666666666666666 0.0 0.5 0.8333333333333334 0.25 1.0 1.0 0.5 0.0 0.0 0.75 0.5 0.16666666666666666 1.0 1.0 0.3333333333333333 0.0 0.0 0.5 0.25 0.5 0.6666666666666666 0.5 1.0 0.8333333333333334 0.75 0.0 1.0 1.0 0.5 0.0 0.0 1.0 0.16666666666666666 0.25 0.0 0.3333333333333333 0.5 0.5 0.5 0.75 1.0 0.6666666666666666 1.0 0.0 0.8333333333333334 0.0 0.5 1.0 0.25 1.0 0.0 0.5 0.0 0.16666666666666666 0.75 0.5 0.3333333333333333 1.0 1.0 0.5 0.0 0.0 0.6666666666666666 0.25 0.5 0.8333333333333334 0.5 1.0 1.0 0.75 0.0 0.0 1.0 0.5 0.16666666666666666 0.0 1.0 0.3333333333333333 0.25 0.0 0.5 0.5 0.5 0.6666666666666666 0.75 1.0 0.8333333333333334 1.0 0.0 1.0 0.0 0.5 0.0 0.25 1.0 0.16666666666666666 0.5 0.0 0.3333333333333333 0.75 0.5 0.5 1.0 1.0 0.6666666666666666 0.0 0.0 0.8333333333333334 0.25 0.5 1.0 0.5 1.0 0.0 0.75 0.0
background 0.2 0.4 0.6
alpha 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666 0.03076676552365592 0.17097088181959966 0.0 0.3934693402873666
transmittance 1.0 0.9692332344763441 0.8035225736890608 0.8035225736890608 0.4873610767136191 0.4723665527410147 0.391605626676799 0.391605626676799 0.23752081909545814 0.23021307174736147 0.19085333986431632 0.19085333986431632 0.11575840213626322 0.11219689052034373 0.09301448921066349 0.09301448921066349 0.05641613950377735 0.05468039736791477 0.045331641611676264 0.045331641611676264 0.02749503049258667 0.026649097336355485 0.022092877665062443 0.022092877665062443 0.013400007665140828 0.012987732771292249 0.010767208646547101 0.010767208646547101 0.006530642163653784 0.006329715427485747 0.005247518399181385 0.005247518399181385 0.003182780796509667 0.0030848569260302594 0.0025574362170995664 0.0025574362170995664 0.0015511634759303816 0.0015034391929775724 0.0012463948683920495 0.0012463948683920495 0.0007559767017882707 0.0007327177438630043 0.0006074443450698789 0.0006074443450698789 0.0003684336193539422 0.0003570981085762476 0.0002960447300568554 0.0002960447300568554 0.00017956020542583297 0.00017403571868811687 0.00014428067839590176 0.00014428067839590176 8.751065505125259e-05 8.481823524646916e-05 7.031678677199808e-05 7.031678677199808e-05 4.264928706969257e-05 4.133710645466825e-05 3.4269664912242954e-05 3.4269664912242954e-05 2.0785602467353605e-05 2.014609670997261e-05 1.670170079024566e-05 1.670170079024566e-05 1.013009359863071e-05
weight 0.03076676552365592 0.16571066078728336 0.0 0.3161614969754416 0.014994523972604404 0.08076092606421571 0.0 0.15408480758134085 0.0073077473480966555 0.03935973188304515 0.0 0.0750949377280531 0.0035615116159194806 0.01918240130968025 0.0 0.036598349706886135 0.0017357421358625796 0.009348755756238504 0.0 0.017836611119089595 0.0008459331562311838 0.004556219671293042 0.0 0.008692869999921615 0.00041227489384857986 0.0022205241247451484 0.0 0.004236566482893316 0.0002009267361680369 0.0010821970283043623 0.0 0.0020647376026717173 9.792387047940774e-05 0.0005274207089306929 0.0 0.0010062727411691847 4.772428295280914e-05 0.00025704432458552285 0.0 0.0004904181666037789 2.325895792526648e-05 0.00012527339879312539 0.0 0.0002390107257159367 1.1335510777694636e-05 6.105337851939218e-05 0.0 0.0001164845246310224 5.524486737716092e-06 2.975504029221512e-05 0.0 5.6770023344649165e-05 2.692419804783424e-06 1.4501448474471082e-05 0.0 2.766749970230551e-05 1.3121806150243215e-06 7.067441542425296e-06 0.0 1.3484062444889349e-05 6.395057573809922e-07 3.444395919726953e-06 0.0 6.571607191614949e-06
opacity 0.9999898699064014
color 0.38796129110988975 0.486693869784634 0.373832937241301
depth_weighted_midpoint 0.809437398524604
depth_weighted_exact 0.8055880748799922
depth_conditional_exact 0.805596235645262
end
`,C=`# Volume rendering with NumPy: batched RGB compositing

A vectorized reference for the emission–absorption model in \`../SPEC.md\`. It handles one ray or a
batch of \`R\` rays at once, with any bin edges: equal bins (the teaching convention) or unequal bins.

- \`volume_rendering.py\`: \`render_rays(edges, sigma, rgb, background)\`. Shapes are listed in the
  module docstring, and equations 1–7 are marked in the code.
- \`test_volume_rendering.py\`: standard-library \`unittest\`. It checks:
  - the shared fixtures, computed independently at 60 digits;
  - analytic results (exact fractions, Beer–Lambert subdivision and scale invariance, empty and
    opaque rays, the stable \`expm1\` form);
  - invariants on seeded random batches, and that a batch equals each ray rendered alone;
  - the input contract.
- \`requirements.txt\`: \`numpy==2.0.2\`, the only dependency.

## Run it (in an isolated virtual environment)

\`\`\`bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m unittest -v test_volume_rendering
.venv/bin/python volume_rendering.py
\`\`\`

Run these inside this folder. The tests read \`../fixtures/volume-rendering.v1.json\`. On Windows,
use \`.venv\\Scripts\\python\`.

## Scope

- **Covered:** single and batched rays, RGB, unequal bins, opaque bins (\`np.inf\`), residual
  transmittance and the background, the weighted and conditional depths.
- **Not covered:** sample placement, NeRF's adjacent-sample spacing and last interval,
  hierarchical sampling, early termination, gradients (PyTorch comes in a later milestone) and GPU
  execution. This is educational reference code, not an optimized renderer.

## Verification record

| Date | Python | NumPy | Platform | Result |
|---|---|---|---|---|
| 2026-12-05 | 3.9.6 | 2.0.2 | macOS 26 arm64 | 10 tests pass (13 fixture cases, analytic, 200 random batches, contract), also with \`-W error\` |
| 2026-12-05 | | | | Mutation check: a naive \`1 - exp(-x)\` and a 1e-9 transmittance error are both caught |

No other Python, NumPy or platform versions have been tested yet.
`,w=`numpy==2.0.2
`,T=`"""Tests for volume_rendering.py with the standard library's unittest (no pytest needed):
the shared fixtures (computed independently at 60 digits), analytic results, invariants on seeded
random batches, single-versus-batched agreement and the input contract.

    python -m unittest -v test_volume_rendering      (run inside this folder, in the virtual environment)
"""
import json
import math
import unittest
from pathlib import Path

import numpy as np

from volume_rendering import render_rays, stopping_fraction

FIXTURES = Path(__file__).resolve().parent.parent / 'fixtures' / 'volume-rendering.v1.json'


def close(actual, expected, rtol, atol):
    actual = np.asarray(actual, dtype=np.float64)
    expected = np.asarray([np.nan if e is None else e for e in np.atleast_1d(expected)], dtype=np.float64).reshape(actual.shape)
    both_nan = np.isnan(actual) & np.isnan(expected)
    return bool(np.all(both_nan | (np.abs(actual - expected) <= atol + rtol * np.abs(expected))))


def invariants(test, out, rgb, background, edges):
    w, t = out['weight'], out['transmittance']
    test.assertTrue(np.all(w >= 0) and np.all((out['alpha'] >= 0) & (out['alpha'] <= 1)))
    test.assertTrue(np.all(np.diff(t, axis=-1) <= 0), 'transmittance never increases')
    test.assertTrue(np.all(t[..., 0] == 1.0))
    test.assertTrue(np.all(np.abs(w.sum(-1) + t[..., -1] - 1) <= 1e-12), 'sum of weights + residual = 1')
    test.assertTrue(close(out['opacity'], w.sum(-1), 1e-12, 1e-300), 'A = sum of weights')
    recomposed = (w[..., None] * rgb).sum(-2) + t[..., -1:] * background
    test.assertTrue(close(out['color'], recomposed, 1e-12, 1e-15), 'C = sum w c + T_N c_bg')
    dc = out['depth_conditional_exact']
    ok = np.isnan(dc) == (out['opacity'] == 0)
    test.assertTrue(np.all(ok), 'conditional depth missing exactly when A = 0')
    lo, hi = np.asarray(edges)[..., 0], np.asarray(edges)[..., -1]
    test.assertTrue(np.all(np.isnan(dc) | ((dc >= lo - 1e-12) & (dc <= hi + 1e-12))), 'conditional depth lies on the ray')


class SharedFixtures(unittest.TestCase):
    def test_every_case(self):
        data = json.loads(FIXTURES.read_text(encoding='utf-8'))
        self.assertEqual(data['schema'], 'nrn.volume-rendering.fixtures/1')
        rtol, atol = data['tolerance']['rtol'], data['tolerance']['atol']
        self.assertGreaterEqual(len(data['cases']), 13)
        for case in data['cases']:
            with self.subTest(case['id']):
                i, e = case['input'], case['expected']
                sigma = [math.inf if s == 'inf' else s for s in i['sigma']]
                out = render_rays(i['edges'], sigma, i['rgb'], i['background'])
                for key, name in [('alpha', 'alpha'), ('transmittance', 'transmittance'), ('weight', 'weight'), ('opacity', 'opacity'),
                                  ('color', 'color'), ('depth_weighted_midpoint', 'depthWeightedMidpoint'),
                                  ('depth_weighted_exact', 'depthWeightedExact'), ('depth_conditional_exact', 'depthConditionalExact')]:
                    self.assertTrue(close(out[key], e[name], rtol, atol), f'{case["id"]} {key}: {out[key]} vs {e[name]}')
                invariants(self, out, np.asarray(i['rgb']), np.asarray(i['background']), i['edges'])

    def test_all_cases_as_one_batch_where_bin_counts_match(self):
        data = json.loads(FIXTURES.read_text(encoding='utf-8'))
        three = [c for c in data['cases'] if len(c['input']['sigma']) == 3]
        self.assertGreaterEqual(len(three), 4)
        edges = np.array([c['input']['edges'] for c in three])
        sigma = np.array([[math.inf if s == 'inf' else s for s in c['input']['sigma']] for c in three])
        out = render_rays(edges, sigma, np.array([c['input']['rgb'] for c in three]), np.array([c['input']['background'] for c in three]))
        for r, case in enumerate(three):
            self.assertTrue(close(out['color'][r], case['expected']['color'], 1e-12, 1e-300), case['id'])
            self.assertTrue(close(out['weight'][r], case['expected']['weight'], 1e-12, 1e-300), case['id'])


class Analytic(unittest.TestCase):
    def test_exact_fractions(self):
        out = render_rays([1, 2, 3, 4, 5], [math.log(2), math.log(4), 0, math.log(2)], [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]], [0.25, 0.5, 0.75])
        np.testing.assert_allclose(out['weight'], [1 / 2, 3 / 8, 0, 1 / 16], rtol=1e-15, atol=1e-300)
        np.testing.assert_allclose(out['opacity'], 15 / 16, rtol=1e-15)
        np.testing.assert_allclose(out['color'], [37 / 64, 15 / 32, 7 / 64], rtol=1e-15)

    def test_beer_lambert_subdivision_invariance(self):
        a_exact = -math.expm1(-0.7 * 4)
        for n in (1, 2, 3, 7, 16, 100, 1000):
            edges = np.linspace(2.0, 6.0, n + 1)
            out = render_rays(edges, np.full(n, 0.7), np.tile([0.9, 0.6, 0.3], (n, 1)), [0.1, 0.2, 0.3])
            np.testing.assert_allclose(out['opacity'], a_exact, rtol=1e-13)
            np.testing.assert_allclose(out['color'][1], a_exact * 0.6 + (1 - a_exact) * 0.2, rtol=1e-13)
            np.testing.assert_allclose(out['depth_conditional_exact'], 2 + 4 * stopping_fraction(2.8), rtol=1e-12)

    def test_scale_invariance(self):
        edges, sigma = np.array([0.5, 0.75, 1.5, 4.0]), np.array([3, 0.4, 1.2])
        rgb = [[0.9, 0.1, 0.2], [0.2, 0.8, 0.3], [0.1, 0.3, 0.95]]
        base = render_rays(edges, sigma, rgb, [0.05, 0.05, 0.1])
        for k in (1e-3, 3.0, 1e6):
            scaled = render_rays(edges * k, sigma / k, rgb, [0.05, 0.05, 0.1])
            np.testing.assert_allclose(scaled['weight'], base['weight'], rtol=1e-12, atol=1e-300)
            np.testing.assert_allclose(scaled['depth_weighted_exact'], k * base['depth_weighted_exact'], rtol=1e-12)

    def test_limits(self):
        empty = render_rays([2, 3, 4], [0, 0], [[1, 1, 1]] * 2, [0.3, 0.6, 0.9])
        self.assertEqual(list(empty['color']), [0.3, 0.6, 0.9])
        self.assertEqual(empty['opacity'], 0.0)
        self.assertTrue(np.isnan(empty['depth_conditional_exact']))
        opaque = render_rays([2, 3, 4], [math.inf, 1], [[0.5, 0.25, 1], [1, 1, 1]], [1, 1, 1])
        self.assertEqual(list(opaque['color']), [0.5, 0.25, 1.0])
        self.assertEqual(opaque['opacity'], 1.0)
        self.assertEqual(float(opaque['depth_conditional_exact']), 2.0)

    def test_stable_opacity_for_thin_bins(self):
        x, truth = 1e-12, 9.999999999995e-13
        self.assertGreater(abs((1 - math.exp(-x)) - truth) / truth, 1e-6, 'the naive form really loses digits')
        self.assertLess(abs(render_rays([0, 1], [x], [[1, 1, 1]], [0, 0, 0])['alpha'][0] - truth) / truth, 1e-15)


class Invariants(unittest.TestCase):
    def test_seeded_random_batches(self):
        rng = np.random.default_rng(20261205)
        for _ in range(200):
            r, n = int(rng.integers(1, 9)), int(rng.integers(1, 65))
            edges = np.cumsum(np.concatenate([rng.uniform(0, 3, (r, 1)), 1e-3 + rng.uniform(0, 2, (r, n))], axis=1), axis=1)
            kind = rng.uniform(size=(r, n))
            sigma = np.where(kind < 0.15, 0.0, np.where(kind < 0.2, 1e3 * rng.uniform(size=(r, n)),
                             np.where(kind < 0.25, 1e-9 * rng.uniform(size=(r, n)), 5 * rng.uniform(size=(r, n)))))
            rgb, bg = rng.uniform(size=(r, n, 3)), rng.uniform(size=(r, 3))
            out = render_rays(edges, sigma, rgb, bg)
            invariants(self, out, rgb, bg, edges)
            self.assertTrue(np.all((out['color'] >= 0) & (out['color'] <= 1 + 1e-15)), 'colors in [0, 1] stay in [0, 1]')
            for k in range(r):  # the batch equals each ray rendered alone
                single = render_rays(edges[k], sigma[k], rgb[k], bg[k])
                np.testing.assert_allclose(out['color'][k], single['color'], rtol=1e-15, atol=1e-300)

    def test_shared_edges_broadcast(self):
        out = render_rays([2, 3, 4, 5], [[0.5, 1, 2], [0, 0.2, 0.4]], np.full((2, 3, 3), 0.5), [0, 0, 0])
        self.assertEqual(out['color'].shape, (2, 3))
        self.assertEqual(out['transmittance'].shape, (2, 4))


class Contract(unittest.TestCase):
    def test_rejects_invalid_input(self):
        bad = [
            ([1], [], np.zeros((0, 3)), [0, 0, 0]),
            ([1, 2], [1, 1], [[0, 0, 0]] * 2, [0, 0, 0]),
            ([2, 1], [1], [[0, 0, 0]], [0, 0, 0]),
            ([1, 1, 2], [1, 1], [[0, 0, 0]] * 2, [0, 0, 0]),
            ([1, math.inf], [1], [[0, 0, 0]], [0, 0, 0]),
            ([1, 2], [-1], [[0, 0, 0]], [0, 0, 0]),
            ([1, 2], [math.nan], [[0, 0, 0]], [0, 0, 0]),
            ([1, 2], [1], [[math.nan, 0, 0]], [0, 0, 0]),
            ([1, 2], [1], [[0, 0, 0]], [math.inf, 0, 0]),
            ([1, 2], [1], [[0, 0]], [0, 0, 0]),
        ]
        for edges, sigma, rgb, bg in bad:
            with self.subTest(edges=edges, sigma=sigma):
                with self.assertRaises(ValueError):
                    render_rays(edges, sigma, rgb, bg)


if __name__ == '__main__':
    unittest.main()
`,E=`"""Emission-absorption volume rendering with NumPy: batched RGB compositing over bins.

Implements ../SPEC.md (version 1) for one ray or a batch of R rays at once, vectorized over rays
and bins. Bins are given by their edges, so equal bins (this course's teaching convention) and
unequal bins both work: the interval lengths are the consecutive edge differences. Sample placement,
NeRF's adjacent-sample convention and hierarchical sampling are deliberately not part of this file.

Shapes (R rays, N bins; a single ray simply drops the leading R axis):
    edges       (R, N+1) or (N+1,)   bin boundaries t_0 < ... < t_N, shared by all rays if 1-D
    sigma       (R, N)               extinction per unit of t, >= 0 (np.inf = fully opaque bin)
    rgb         (R, N, 3)            emitted radiance per bin (any finite value, HDR allowed)
    background  (3,) or (R, 3)       radiance behind t_N
Returns a dict of arrays:
    alpha (R, N), transmittance (R, N+1), weight (R, N), opacity (R,), color (R, 3),
    depth_weighted_midpoint (R,), depth_weighted_exact (R,), depth_conditional_exact (R,) (NaN where A = 0)

Requires NumPy (tested with 2.0.2 on Python 3.9.6). Educational reference code, not optimized.
"""
import numpy as np

SERIES_BELOW = 1e-3  # below this optical thickness, phi uses its series (truncation error < x^5/30240)


def stopping_fraction(x):
    """phi(x) = 1/x - 1/(e^x - 1): mean stopping position inside a constant-density bin, as a fraction of its width."""
    x = np.asarray(x, dtype=np.float64)
    # Both branches are evaluated and np.where keeps one: silence the warnings from the discarded branch.
    with np.errstate(divide='ignore', invalid='ignore', over='ignore'):
        closed = 1.0 / x - 1.0 / np.expm1(x)  # gives 0 at x = inf: the ray stops at the front edge
        series = 0.5 - x / 12.0 + x**3 / 720.0
    return np.where(x < SERIES_BELOW, series, closed)


def _validate(edges, sigma, rgb, background):
    edges = np.asarray(edges, dtype=np.float64)
    sigma = np.asarray(sigma, dtype=np.float64)
    rgb = np.asarray(rgb, dtype=np.float64)
    background = np.asarray(background, dtype=np.float64)
    if sigma.ndim not in (1, 2) or sigma.shape[-1] < 1:
        raise ValueError(f'sigma must have shape (N,) or (R, N) with N >= 1, got {sigma.shape}')
    n = sigma.shape[-1]
    lead = sigma.shape[:-1]
    if edges.shape not in ((n + 1,), lead + (n + 1,)):
        raise ValueError(f'edges must have shape ({n + 1},) or {lead + (n + 1,)}, got {edges.shape}')
    if rgb.shape != lead + (n, 3):
        raise ValueError(f'rgb must have shape {lead + (n, 3)}, got {rgb.shape}')
    if background.shape not in ((3,), lead + (3,)):
        raise ValueError(f'background must have shape (3,) or {lead + (3,)}, got {background.shape}')
    if not np.all(np.isfinite(edges)) or not np.all(np.diff(edges, axis=-1) > 0):
        raise ValueError('edges must be finite and strictly increasing')
    if not np.all(sigma >= 0):  # also rejects NaN
        raise ValueError('density must be >= 0')
    if not (np.all(np.isfinite(rgb)) and np.all(np.isfinite(background))):
        raise ValueError('colors must be finite')
    return np.broadcast_to(edges, lead + (n + 1,)), sigma, rgb, background


def render_rays(edges, sigma, rgb, background):
    """Composites every ray front to back. Raises ValueError for inputs that break the contract."""
    edges, sigma, rgb, background = _validate(edges, sigma, rgb, background)
    delta = np.diff(edges, axis=-1)                                    # interval lengths      (R, N)
    x = sigma * delta                                                  # Eq. 1 optical thickness
    zero = np.zeros(x.shape[:-1] + (1,))
    tau = np.concatenate([zero, np.cumsum(x, axis=-1)], axis=-1)       # Eq. 2 optical depth   (R, N+1)
    transmittance = np.exp(-tau)                                       # Eq. 3 T_0 .. T_N
    alpha = -np.expm1(-x)                                              # Eq. 4 stable 1 - e^-x
    weight = transmittance[..., :-1] * alpha                           # Eq. 5 w_i = T_i alpha_i
    foreground = np.einsum('...n,...nc->...c', weight, rgb)            # Eq. 6 sum_i w_i c_i  (R, 3)
    color = foreground + transmittance[..., -1:] * background          # Eq. 6 + T_N c_bg
    opacity = -np.expm1(-tau[..., -1])                                 # Eq. 7 A = 1 - e^-tau_N

    front = edges[..., :-1]
    depth_mid = np.sum(weight * (front + 0.5 * delta), axis=-1)
    depth_exact = np.sum(weight * (front + delta * stopping_fraction(x)), axis=-1)
    with np.errstate(divide='ignore', invalid='ignore'):
        depth_conditional = np.where(opacity > 0, depth_exact / opacity, np.nan)
    return {
        'alpha': alpha, 'transmittance': transmittance, 'weight': weight, 'opacity': opacity, 'color': color,
        'depth_weighted_midpoint': depth_mid, 'depth_weighted_exact': depth_exact,
        'depth_conditional_exact': depth_conditional,
    }


if __name__ == '__main__':
    # Ray A of the Volume rendering module's worked example, printed bin by bin.
    out = render_rays([2.0, 3.0, 4.0, 5.0], [0.5, 1.0, 2.0], [[1, 1, 1], [0.5, 0.5, 0.5], [0.2, 0.2, 0.2]], [0, 0, 0])
    print('bin  alpha     T_i       w_i')
    for i in range(3):
        print(f'{i:3d}  {out["alpha"][i]:.6f}  {out["transmittance"][i]:.6f}  {out["weight"][i]:.6f}')
    print(f'T_N = {out["transmittance"][-1]:.6f}, A = {out["opacity"]:.6f}, C = {np.round(out["color"], 6)}')
`,D=`# Volume rendering along one ray: shared specification and verification contract

Version 1 (C3a, 2026-12-05). Every implementation track (TypeScript, C++ and NumPy now; PyTorch in
a later milestone) implements this specification in its own idiom and is checked against the same
contract.
No language's code is the source of truth: the mathematics below is, and the fixtures are computed
from it independently.

## Model

Emission and absorption only, no scattering. A ray is split into $N \\ge 1$ bins
$[t_i, t_{i+1})$, $t_0 < t_1 < \\dots < t_N$, all finite. Bin $i$ has extinction (density)
$\\sigma_i \\ge 0$ per unit of $t$, constant over the bin ($+\\infty$ allowed: a fully opaque bin),
and emitted radiance $\\mathbf c_i$ (RGB, finite, any range; high dynamic range is fine). Behind
$t_N$ is a background $\\mathbf c_{\\mathrm{bg}}$. This is the Volume rendering module's
piecewise-constant model with its own bins as integration intervals.

| Eq. | Quantity | Definition | Meaning |
|---|---|---|---|
| — | interval length | $\\delta_i = t_{i+1} - t_i$ | width of bin $i$, from consecutive edges |
| 1 | optical thickness | $x_i = \\sigma_i \\delta_i$ | dimensionless |
| 2 | optical depth | $\\tau_i = \\sum_{j<i} x_j$ | in front of bin $i$ |
| 3 | transmittance | $T_i = e^{-\\tau_i}$, $i = 0..N$ | probability of reaching bin $i$; $T_N$ is the residual |
| 4 | opacity | $\\alpha_i = 1 - e^{-x_i}$ | probability of stopping in bin $i$, given it was reached |
| 5 | weight | $w_i = T_i \\alpha_i$ | probability mass of stopping in bin $i$ |
| 6 | color | $\\mathbf C = \\sum_i w_i \\mathbf c_i + T_N \\mathbf c_{\\mathrm{bg}}$ | the background enters only through $T_N$ |
| 7 | accumulated opacity | $A = 1 - e^{-\\tau_N} = \\sum_i w_i$ | |
| weighted depth (midpoint) | $\\sum_i w_i (t_i + \\delta_i/2)$ | unnormalized moment, midpoint estimate |
| weighted depth (exact) | $D_w = \\sum_i w_i (t_i + \\delta_i \\varphi(x_i))$, $\\varphi(x) = 1/x - 1/(e^x - 1)$ | exact for this model; $\\varphi(0) = 1/2$, $\\varphi(\\infty) = 0$ |
| conditional depth | $D_c = D_w / A$ | defined only when $A > 0$ |

## Inputs and outputs

- **Inputs:** \`edges\` (N+1), \`sigma\` (N), \`rgb\` (N×3), \`background\` (3).
- **Outputs:**
  - \`alpha\` (N), \`transmittance\` (N+1, starting with 1), \`weight\` (N);
  - \`opacity\` (scalar), \`color\` (3);
  - \`depthWeightedMidpoint\`, \`depthWeightedExact\`, and \`depthConditionalExact\` (absent or null when $A = 0$).
- **Invalid input is rejected, never silently repaired:** wrong sizes, $N = 0$, non-finite or
  non-increasing edges, negative or NaN density, non-finite colors.
- Batched forms, for example \`(R, N)\` arrays in NumPy or flat \`[R, N]\` arrays in TypeScript, apply
  this per ray and must agree with it.

## Interval convention

The bins are the integration intervals, and their lengths are consecutive edge differences. Equal
bins are the teaching convention (the module's worked examples and the playground); unequal bins
are equally valid and are covered by the fixtures. This is generic interval-based volume
rendering. NeRF's discretization (intervals between adjacent random samples, its treatment of the
last interval, and hierarchical sampling) is a different convention and isn't part of this
specification.

## Numerical contract

- Compute $\\alpha$ and $A$ as $-\\mathrm{expm1}(-x)$, or with an equivalent stable method. Using
  $1 - e^{-x}$ loses about $\\log_{10}(1/x)$ digits: at $x = 10^{-12}$ the fourth digit is already wrong.
- Use a series for $\\varphi$ below $x = 10^{-3}$: $\\varphi \\approx 1/2 - x/12 + x^3/720$.
- $T_i$ may come from $e^{-\\tau_i}$ or from a running product of $(1 - \\alpha_j)$. Both meet the
  tolerance on the fixtures; the first is one rounding from the exact value regardless of $N$.
- Implementations use IEEE binary64 unless their track states otherwise. A later PyTorch float32
  track will declare its own tolerance.
- **Residual transmittance and the background:** $T_N$ is reported as the last entry of
  \`transmittance\`. The background contributes exactly $T_N \\mathbf c_{\\mathrm{bg}}$; the bins
  contribute nothing for it.
- **Agreement with the fixtures:** $|a - e| \\le \\mathrm{atol} + \\mathrm{rtol}\\,|e|$, with
  $\\mathrm{rtol} = 10^{-12}$ and $\\mathrm{atol} = 10^{-300}$.
  - **Why these values:**
    - $\\mathrm{rtol} = 10^{-12}$ leaves room for the few thousand roundings a 64-bin ray can
      accumulate in binary64 (unit roundoff about $1.1 \\times 10^{-16}$). The different summation
      orders between tracks (running product versus summed optical depth; sequential sum versus
      \`einsum\`) also fit.
    - The absolute term is tiny on purpose. Small quantities such as $\\alpha = 10^{-12}$ or
      $10^{-300}$ must still agree *relatively*, so a precision-losing formula fails instead of
      passing as "close to zero". The fixtures contain no subnormal values.
    - An expected value of exactly 0 (an empty bin, light behind an opaque bin) must be reproduced
      as 0, or within $10^{-300}$.
  - **What it does not promise:** this is an acceptance test on these inputs. It does not
    guarantee 12 correct digits for every possible input. A quantity formed by cancellation, or a
    much longer ray, could legitimately differ by more.
- **Tolerances for invariants and analytic checks:**
  - $\\sum_i w_i + T_N = 1$ within $10^{-12}$ absolute (a sum of quantities at most 1);
  - $A = \\sum_i w_i$ and the color recomposition within $10^{-12}$ relative (with $10^{-15}$
    absolute for the color);
  - exact fractions within $10^{-15}$ relative;
  - subdivision invariance within $10^{-13}$ relative, up to 1,000 bins;
  - within one track, a batched result equals the single-ray result (TypeScript: identical;
    NumPy: within $10^{-15}$ relative).

## Verification evidence (all three are required of every track)

1. **Shared fixtures** (\`fixtures/volume-rendering.v1.json\`, and the same values in
   \`volume-rendering.v1.txt\` for languages without a JSON parser).
   - **How they are made:** \`fixtures/generate_fixtures.py\` computes them from the definitions
     above, with Python's standard-library \`decimal\` at 60 digits. It starts from the exact binary64
     inputs and rounds once at the end.
   - **What they cover:**
     - an exact-fraction case (densities $\\ln 2$, $\\ln 4$, so the weights are $1/2, 3/8, 0, 1/16$);
     - the module's worked rays A and B;
     - a homogeneous slab split into 1, 4 and 16 bins;
     - an empty ray, an infinitely dense bin, a thin bin ($x = 10^{-12}$) and a vanishing ray ($x = 10^{-300}$);
     - unequal bins, high-dynamic-range radiance, and a 64-bin ray.
2. **Analytic results:**
   - Beer–Lambert subdivision invariance: $A = 1 - e^{-\\sigma L}$ for any split of a homogeneous slab.
   - The exact conditional depth of a homogeneous slab is $t_0 + L\\,\\varphi(\\sigma L)$.
   - Scale invariance: stretching $t$ by $k$ and dividing $\\sigma$ by $k$ leaves $\\alpha$, $w$ and
     $\\mathbf C$ unchanged.
   - An empty ray gives exactly the background.
   - An infinitely dense bin gives exactly its own color, with depth at its front edge.
3. **Invariants** on every fixture and on seeded random rays:
   - $\\sum_i w_i + T_N = 1$, and $A = \\sum_i w_i$;
   - $0 \\le \\alpha_i \\le 1$, and $w_i \\ge 0$;
   - $T$ never increases;
   - $\\mathbf C$ equals its recomposition from the weights;
   - colors in $[0, 1]$ composite to a color in $[0, 1]$;
   - $D_c$ lies in $[t_0, t_N]$ when $A > 0$.

The research workflow's analytic reference (\`src/research/reference.ts\`) stays independent of all
of this by design and is not one of the tracks.

## Out of scope (version 1)

Sample placement (uniform or stratified), NeRF's adjacent-sample interval convention, early
termination, hierarchical sampling, batching across rays, GPU code, complete ray marchers,
acceleration structures and full renderers.
`,O=`// Volume rendering along rays, in TypeScript. This is the file the Implementation view shows, and
// the code the site runs: the module's worked examples, the playground's CPU check and the research
// workflow all call renderBins, and renderRays reuses the same per-ray core for batches.
//
// A ray is split into bins [t_i, t_{i+1}) given by their edges (equal or unequal widths). Bin i has
// a constant density σ_i ≥ 0 (per unit of t; Infinity = fully opaque) and emits color c_i.
// "Eq. n" refers to the shared specification, implementations/volume-rendering/SPEC.md.

/** Below this optical thickness, the within-bin depth uses its series, which is accurate there; the closed form cancels badly. */
export const DEPTH_SERIES_THRESHOLD = 1e-3

/**
 * Where, on average, a ray that stops inside a bin of constant density stops,
 * as a fraction of the bin width from its front edge: φ(x) = 1/x − 1/(eˣ − 1)
 * for optical thickness x = σδ. It tends to 1/2 as x → 0 (an empty bin; its
 * weight is then 0 anyway) and to 1/x as x grows.
 */
export function stoppingFraction(x: number): number {
  if (!(x >= 0)) throw new Error('optical thickness must be ≥ 0')
  if (x < DEPTH_SERIES_THRESHOLD) return 0.5 - x / 12 + (x * x * x) / 720
  return 1 / x - 1 / Math.expm1(x)
}

/** Rejects bin boundaries that are not finite and strictly increasing, so every bin has a positive, finite width. */
export function checkEdges(edges: readonly number[]): void {
  if (edges.length < 1 || !edges.every((edge, k) => Number.isFinite(edge) && (k === 0 || edge > edges[k - 1]))) {
    throw new Error('bin boundaries must be finite and strictly increasing')
  }
}

/** What each bin of one ray contributes, before any color: the core shared by renderBins and renderRays. */
export interface BinTrace {
  /** α_i: the probability that light reaching bin i stops inside it. */
  alphas: number[]
  /** T_i: light reaching bin i (T_0 = 1). */
  transmittances: number[]
  /** w_i = T_i α_i: the probability of stopping in bin i. */
  weights: number[]
  /** T_N: light left after the last bin, the background's share. */
  residualTransmittance: number
  /** Σ w_i m_i with bin midpoints m_i: an unnormalized moment. */
  weightedDepthMidpoint: number
  /** The same moment, exact for constant density in each bin. */
  weightedDepthExact: number
}

/** One ray, front to back: interval lengths, optical thickness, opacity, transmittance and weights. */
export function traceBins(edges: readonly number[], densities: readonly number[]): BinTrace {
  checkEdges(edges)
  if (densities.length !== edges.length - 1) throw new Error('one density per bin')
  const alphas: number[] = []
  const transmittances: number[] = []
  const weights: number[] = []
  let transmittance = 1 // T_0 = 1: all the light enters the first bin
  let weightedDepthMidpoint = 0
  let weightedDepthExact = 0
  densities.forEach((density, i) => {
    if (!(density >= 0)) throw new Error('density must be ≥ 0')
    const width = edges[i + 1] - edges[i] // interval length δ_i
    const thickness = density * width // Eq. 1: x_i = σ_i δ_i
    const alpha = -Math.expm1(-thickness) // Eq. 4: α_i = 1 − e^(−x_i), stable for thin bins
    const weight = transmittance * alpha // Eq. 5: w_i = T_i α_i
    alphas.push(alpha)
    transmittances.push(transmittance)
    weights.push(weight)
    weightedDepthMidpoint += weight * (edges[i] + width / 2)
    weightedDepthExact += weight * (edges[i] + width * stoppingFraction(thickness))
    transmittance *= 1 - alpha // Eqs. 2–3: T_(i+1) = T_i e^(−x_i) = e^(−τ_(i+1))
  })
  return { alphas, transmittances, weights, residualTransmittance: transmittance, weightedDepthMidpoint, weightedDepthExact }
}

export interface BinnedRay {
  alphas: number[]
  /** T_i: light reaching bin i (T_1 = 1). */
  transmittances: number[]
  /** w_i = T_i α_i: the probability of stopping in bin i. */
  weights: number[]
  /** A = Σ w_i = 1 − T_{N+1}. */
  accumulatedOpacity: number
  /** T_{N+1}: the probability of passing through without stopping. */
  residualTransmittance: number
  /** Σ w_i c_i, with nothing for the background. */
  foregroundColor: number
  /** Σ w_i c_i + T_{N+1} c_bg. */
  color: number
  /** Σ w_i m_i with bin midpoints m_i: the unnormalized weighted depth, midpoint estimate. */
  weightedDepthMidpoint: number
  /** The same moment computed exactly for constant density in each bin. */
  weightedDepthExact: number
  /** Conditional expected depth (weighted depth ÷ A), or null when A = 0. */
  conditionalDepthMidpoint: number | null
  conditionalDepthExact: number | null
}

/**
 * Composites one ray over bins with constant density and color, front to back (one color channel).
 * A density of +Infinity is allowed (a fully opaque bin) and still gives finite results.
 */
export function renderBins(edges: readonly number[], densities: readonly number[], colors: readonly number[], background = 0): BinnedRay {
  checkEdges(edges)
  if (densities.length !== edges.length - 1 || colors.length !== densities.length) throw new Error('one density and one color per bin')
  if (![...colors, background].every(Number.isFinite)) throw new Error('colors and background must be finite')
  const trace = traceBins(edges, densities)
  let foregroundColor = 0
  trace.weights.forEach((weight, i) => {
    foregroundColor += weight * colors[i] // Eq. 6, the bins' part: Σ w_i c_i
  })
  const accumulatedOpacity = trace.weights.reduce((sum, weight) => sum + weight, 0) // Eq. 7: A = Σ w_i
  return {
    alphas: trace.alphas,
    transmittances: trace.transmittances,
    weights: trace.weights,
    accumulatedOpacity,
    residualTransmittance: trace.residualTransmittance,
    foregroundColor,
    color: foregroundColor + trace.residualTransmittance * background, // Eq. 6: + T_N c_bg
    weightedDepthMidpoint: trace.weightedDepthMidpoint,
    weightedDepthExact: trace.weightedDepthExact,
    conditionalDepthMidpoint: accumulatedOpacity > 0 ? trace.weightedDepthMidpoint / accumulatedOpacity : null,
    conditionalDepthExact: accumulatedOpacity > 0 ? trace.weightedDepthExact / accumulatedOpacity : null,
  }
}

/** A batch of R rays with N bins each, as flat row-major arrays (shapes in brackets). */
export interface RayBatch {
  rays: number
  bins: number
  /** [N+1] shared by every ray, or [R, N+1]. */
  edges: ArrayLike<number>
  /** [R, N] densities. */
  sigma: ArrayLike<number>
  /** [R, N, 3] emitted RGB. */
  rgb: ArrayLike<number>
  /** [3] shared, or [R, 3]. */
  background: ArrayLike<number>
}

/** The batch's results, row-major like its inputs. */
export interface RenderedBatch {
  rays: number
  bins: number
  /** [R, N] */
  alpha: Float64Array
  /** [R, N+1]: T_0 … T_N for each ray. */
  transmittance: Float64Array
  /** [R, N] */
  weight: Float64Array
  /** [R] */
  opacity: Float64Array
  /** [R, 3] */
  color: Float64Array
  /** [R] */
  depthWeightedMidpoint: Float64Array
  /** [R] */
  depthWeightedExact: Float64Array
  /** [R]: NaN where A = 0. */
  depthConditionalExact: Float64Array
}

function expectLength(name: string, array: ArrayLike<number>, allowed: readonly number[], shapes: string): void {
  if (!allowed.includes(array.length)) throw new Error(\`\${name} has \${array.length} values; expected \${shapes}\`)
}

/** Renders R rays of N RGB bins each, with the same per-ray core as renderBins. */
export function renderRays(batch: RayBatch): RenderedBatch {
  const { rays: R, bins: N } = batch
  if (!Number.isInteger(R) || R < 1 || !Number.isInteger(N) || N < 1) throw new Error('need whole numbers R ≥ 1 rays and N ≥ 1 bins')
  expectLength('edges', batch.edges, [N + 1, R * (N + 1)], \`[\${N + 1}] or [\${R}, \${N + 1}]\`)
  expectLength('sigma', batch.sigma, [R * N], \`[\${R}, \${N}]\`)
  expectLength('rgb', batch.rgb, [R * N * 3], \`[\${R}, \${N}, 3]\`)
  expectLength('background', batch.background, [3, R * 3], \`[3] or [\${R}, 3]\`)
  if (!Array.from(batch.rgb).every(Number.isFinite) || !Array.from(batch.background).every(Number.isFinite)) throw new Error('colors and background must be finite')
  const sharedEdges = batch.edges.length === N + 1
  const out: RenderedBatch = {
    rays: R,
    bins: N,
    alpha: new Float64Array(R * N),
    transmittance: new Float64Array(R * (N + 1)),
    weight: new Float64Array(R * N),
    opacity: new Float64Array(R),
    color: new Float64Array(R * 3),
    depthWeightedMidpoint: new Float64Array(R),
    depthWeightedExact: new Float64Array(R),
    depthConditionalExact: new Float64Array(R),
  }
  const slice = (array: ArrayLike<number>, start: number, length: number) => Array.from({ length }, (_, k) => array[start + k])
  for (let r = 0; r < R; r++) {
    const trace = traceBins(sharedEdges ? slice(batch.edges, 0, N + 1) : slice(batch.edges, r * (N + 1), N + 1), slice(batch.sigma, r * N, N))
    out.alpha.set(trace.alphas, r * N)
    out.weight.set(trace.weights, r * N)
    out.transmittance.set([...trace.transmittances, trace.residualTransmittance], r * (N + 1))
    const opacity = trace.weights.reduce((sum, weight) => sum + weight, 0) // Eq. 7
    out.opacity[r] = opacity
    const background = batch.background.length === 3 ? 0 : r * 3
    for (let c = 0; c < 3; c++) {
      let foreground = 0
      trace.weights.forEach((weight, i) => {
        foreground += weight * batch.rgb[(r * N + i) * 3 + c] // Eq. 6, per channel
      })
      out.color[r * 3 + c] = foreground + trace.residualTransmittance * batch.background[background + c]
    }
    out.depthWeightedMidpoint[r] = trace.weightedDepthMidpoint
    out.depthWeightedExact[r] = trace.weightedDepthExact
    out.depthConditionalExact[r] = opacity > 0 ? trace.weightedDepthExact / opacity : NaN
  }
  return out
}
`,k=[{n:1,tex:`x_i = \\sigma_i\\,\\delta_i,\\quad \\delta_i = t_{i+1} - t_i`},{n:2,tex:`\\tau_i = \\textstyle\\sum_{j<i} x_j`},{n:3,tex:`T_i = e^{-\\tau_i}`},{n:4,tex:`\\alpha_i = 1 - e^{-x_i}`},{n:5,tex:`w_i = T_i\\,\\alpha_i`},{n:6,tex:`\\mathbf C = \\textstyle\\sum_i w_i\\,\\mathbf c_i + T_N\\,\\mathbf c_{\\mathrm{bg}}`},{n:7,tex:`A = 1 - e^{-\\tau_N} = \\textstyle\\sum_i w_i`}],A=[{id:`edges`,tex:`t_0 < \\dots < t_N`,single:`(N+1)`,batch:`(N+1) or (R, N+1)`,direction:`input`},{id:`sigma`,tex:`\\sigma_i \\ge 0`,single:`(N)`,batch:`(R, N)`,direction:`input`},{id:`rgb`,tex:`\\mathbf c_i`,single:`(N, 3)`,batch:`(R, N, 3)`,direction:`input`},{id:`background`,tex:`\\mathbf c_{\\mathrm{bg}}`,single:`(3)`,batch:`(3) or (R, 3)`,direction:`input`},{id:`alpha`,tex:`\\alpha_i`,single:`(N)`,batch:`(R, N)`,direction:`output`},{id:`transmittance`,tex:`T_0 \\dots T_N`,single:`(N+1)`,batch:`(R, N+1)`,direction:`output`},{id:`weight`,tex:`w_i`,single:`(N)`,batch:`(R, N)`,direction:`output`},{id:`opacity`,tex:`A`,single:`()`,batch:`(R)`,direction:`output`},{id:`color`,tex:`\\mathbf C`,single:`(3)`,batch:`(R, 3)`,direction:`output`}],j=[{id:`ray-a`,edges:[2,3,4,5],sigma:[.5,1,2],rgb:[[1,1,1],[.5,.5,.5],[.2,.2,.2]],background:[0,0,0]},{id:`ray-b`,edges:[2,3,4,5],sigma:[0,.2,.4],rgb:[[1,1,1],[.5,.5,.5],[.2,.2,.2]],background:[0,0,0]},{id:`opaque`,edges:[2,3,4,5],sigma:[1/0,1,1],rgb:[[.9,.5,.2],[.2,.6,1],[1,1,1]],background:[.1,.2,.4]},{id:`unequal`,edges:[.5,.75,1.5,4],sigma:[3,.4,1.2],rgb:[[.9,.1,.2],[.2,.8,.3],[.1,.3,.95]],background:[.05,.05,.1]}],M=[{id:`typescript`,language:`typescript`,shown:{path:`typescript/volumeRendering.ts`,source:O},files:[{path:`typescript/volumeRendering.ts`,source:O}],commands:[]},{id:`cpp`,language:`cpp`,shown:{path:`cpp/volume_rendering.hpp`,source:y},files:[{path:`cpp/volume_rendering.hpp`,source:y},{path:`cpp/test_volume_rendering.cpp`,source:v},{path:`cpp/example.cpp`,source:h},{path:`cpp/Makefile`,source:g},{path:`cpp/README.md`,source:_}],commands:[`cd cpp`,`make test`,`make example`]},{id:`numpy`,language:`python`,shown:{path:`python/volume_rendering.py`,source:E},files:[{path:`python/volume_rendering.py`,source:E},{path:`python/test_volume_rendering.py`,source:T},{path:`python/requirements.txt`,source:w},{path:`python/README.md`,source:C}],commands:[`cd python`,`python3 -m venv .venv`,`.venv/bin/python -m pip install -r requirements.txt`,`.venv/bin/python -m unittest -v test_volume_rendering`]}],N=[{path:`SPEC.md`,source:D},{path:`fixtures/volume-rendering.v1.json`,source:x},{path:`fixtures/volume-rendering.v1.txt`,source:S},{path:`fixtures/generate_fixtures.py`,source:b}],P={typescript:{date:`2026-12-05`,environment:`Vitest 4 on Node.js, in this repository`,result:`13 fixture cases (single and batched), exact agreement of batched and single rays, invariants on 100 seeded batches, shape errors`},cpp:{date:`2026-12-05`,environment:`Apple clang 21.0.0, macOS arm64; C++17 and C++20; -Wall -Wextra -Wpedantic -Wconversion -Werror; AddressSanitizer and UBSan`,result:`208,211 checks, 0 failed`},numpy:{date:`2026-12-05`,environment:`Python 3.9.6, NumPy 2.0.2, macOS arm64, isolated virtual environment`,result:`10 tests (13 fixture cases, analytic results, 200 seeded batches, input contract), also with warnings as errors`}},F={typescript:`//`,cpp:`//`,python:`#`};function I(e,t){let n=Object.fromEntries(k.map(({n:e})=>[e,[]]));return e.split(`
`).forEach((e,r)=>{let i=e.indexOf(F[t]);if(!(i<0||e.slice(0,i).trim()===``))for(let t of e.slice(i).matchAll(/Eqs?\.\s*(\d+)(?:\s*[–-]\s*(\d+))?/g)){let e=Number(t[1]),i=t[2]?Number(t[2]):e;for(let t=e;t<=i;t++)t in n&&n[t].push(r+1)}}),n}var L=t(),R=e=>`rgb(${e.map(e=>Math.round(Math.min(1,Math.max(0,e))*255)).join(`, `)})`;function z({hidden:e=!1}){let{locale:t}=r(),n=d[t];return(0,L.jsxs)(`section`,{className:`detail-section implementation-track`,"data-learning-section":`code`,"data-implementation-track":`volume-rendering`,hidden:e,children:[(0,L.jsx)(`h2`,{children:n.heading}),n.intro.map(e=>(0,L.jsx)(`p`,{children:(0,L.jsx)(i,{text:e})},e)),(0,L.jsx)(B,{text:n}),(0,L.jsx)(V,{text:n}),(0,L.jsx)(H,{text:n}),(0,L.jsx)(W,{text:n}),(0,L.jsx)(G,{text:n}),(0,L.jsx)(K,{text:n}),(0,L.jsx)(J,{text:n}),(0,L.jsx)(Y,{text:n}),(0,L.jsx)(X,{text:n})]})}function B({text:e}){let t=e.contract,n=(e,n)=>(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`tr`,{className:`implementation-group`,children:(0,L.jsx)(`th`,{scope:`colgroup`,colSpan:4,children:n})}),A.filter(t=>t.direction===e).map(e=>(0,L.jsxs)(`tr`,{"data-contract":e.id,children:[(0,L.jsxs)(`th`,{scope:`row`,children:[(0,L.jsx)(`code`,{children:e.id}),(0,L.jsx)(`br`,{}),(0,L.jsx)(a,{tex:e.tex})]}),(0,L.jsx)(`td`,{children:(0,L.jsx)(`code`,{children:e.single})}),(0,L.jsx)(`td`,{children:(0,L.jsx)(`code`,{children:e.batch})}),(0,L.jsxs)(`td`,{className:`implementation-meaning`,children:[(0,L.jsx)(i,{text:t.rows[e.id].meaning}),(0,L.jsx)(`br`,{}),(0,L.jsxs)(`span`,{className:`muted`,children:[t.columns.unit,`: `,(0,L.jsx)(i,{text:t.rows[e.id].unit})]})]})]},e.id))]});return(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`h3`,{children:t.heading}),(0,L.jsx)(`p`,{children:(0,L.jsx)(i,{text:t.intro})}),(0,L.jsx)(`div`,{className:`table-scroll`,children:(0,L.jsxs)(`table`,{className:`numbers-table implementation-contract`,children:[(0,L.jsx)(`thead`,{children:(0,L.jsxs)(`tr`,{children:[(0,L.jsx)(`th`,{scope:`col`,children:t.columns.name}),(0,L.jsx)(`th`,{scope:`col`,children:t.columns.single}),(0,L.jsx)(`th`,{scope:`col`,children:t.columns.batch}),(0,L.jsx)(`th`,{scope:`col`,children:t.columns.meaning})]})}),(0,L.jsxs)(`tbody`,{children:[n(`input`,t.inputs),n(`output`,t.outputs)]})]})}),(0,L.jsx)(`p`,{className:`muted`,children:t.validation})]})}function V({text:e}){let t=e.oneRay,[n,r]=(0,u.useState)(`ray-a`),o=j.find(e=>e.id===n),[c,l]=(0,u.useState)(()=>o.sigma.map(String)),d=e=>{r(e.id),l(e.sigma.map(e=>e===1/0?`Infinity`:String(e)))},h=c.map(p),g=h.every(e=>e!==null),_=o.sigma.length,v=g?s({rays:1,bins:_,edges:o.edges,sigma:h,rgb:o.rgb.flat(),background:o.background}):null,y=v?m(v.alpha):null;return(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`h3`,{children:t.heading}),(0,L.jsx)(`p`,{children:t.intro}),(0,L.jsx)(`div`,{className:`perspective-options implementation-presets`,role:`group`,"aria-label":t.presetsLabel,children:j.map(e=>(0,L.jsx)(`button`,{type:`button`,className:`perspective-option${e.id===n?` perspective-selected`:``}`,"aria-pressed":e.id===n,"data-preset":e.id,onClick:()=>d(e),children:t.presets[e.id]},e.id))}),(0,L.jsxs)(`fieldset`,{className:`implementation-densities`,children:[(0,L.jsx)(`legend`,{children:t.densitiesLabel}),c.map((e,n)=>(0,L.jsxs)(`label`,{children:[(0,L.jsxs)(`span`,{className:`muted`,children:[`σ`,n+1]}),(0,L.jsx)(`input`,{type:`text`,inputMode:`decimal`,value:e,"aria-label":t.densityLabel(n+1),"aria-invalid":h[n]===null,onChange:e=>l(c.map((t,r)=>r===n?e.target.value:t))})]},n)),(0,L.jsx)(`p`,{className:`muted implementation-hint`,children:t.infinityHint}),!g&&(0,L.jsx)(`p`,{className:`implementation-error`,role:`alert`,children:t.invalidDensity})]}),v&&(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`p`,{className:`muted`,children:(0,L.jsx)(i,{text:t.howToRead})}),(0,L.jsx)(`div`,{className:`table-scroll`,children:(0,L.jsxs)(`table`,{className:`numbers-table implementation-steps`,"data-ray":n,children:[(0,L.jsx)(`thead`,{children:(0,L.jsx)(`tr`,{children:[`bin`,`length`,`density`,`thickness`,`opacity`,`transmittance`,`weight`,`contribution`].map(e=>(0,L.jsx)(`th`,{scope:`col`,children:(0,L.jsx)(i,{text:t.columns[e]})},e))})}),(0,L.jsx)(`tbody`,{children:Array.from({length:_},(e,t)=>{let n=o.edges[t+1]-o.edges[t],r=h[t],i=v.weight[t],a=o.rgb[t].map(e=>i*e);return(0,L.jsxs)(`tr`,{children:[(0,L.jsxs)(`th`,{scope:`row`,children:[t+1,(0,L.jsx)(`br`,{}),(0,L.jsxs)(`span`,{className:`muted`,children:[`[`,f(o.edges[t]),`, `,f(o.edges[t+1]),`)`]})]}),(0,L.jsx)(`td`,{children:f(n)}),(0,L.jsx)(`td`,{children:f(r)}),(0,L.jsx)(`td`,{children:f(r*n)}),(0,L.jsx)(`td`,{children:f(v.alpha[t])}),(0,L.jsx)(`td`,{children:f(v.transmittance[t])}),(0,L.jsx)(`td`,{children:f(i)}),(0,L.jsxs)(`td`,{className:`implementation-contribution`,children:[(0,L.jsx)(`span`,{className:`implementation-swatch`,style:{background:R(a)},"aria-hidden":`true`}),a.map(e=>f(e,4)).join(`, `)]})]},t)})})]})}),(0,L.jsxs)(`dl`,{className:`implementation-summary`,"data-summary":n,children:[(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`dt`,{children:(0,L.jsx)(i,{text:t.background})}),(0,L.jsxs)(`dd`,{children:[(0,L.jsx)(a,{tex:`T_N = ${f(v.transmittance[_])}`}),` · (`,o.background.map(e=>f(v.transmittance[_]*e)).join(`, `),`)`]})]}),(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`dt`,{children:(0,L.jsx)(i,{text:t.total})}),(0,L.jsxs)(`dd`,{"data-total":!0,children:[(0,L.jsx)(`span`,{className:`implementation-swatch implementation-swatch-large`,style:{background:R(Array.from(v.color))},role:`img`,"aria-label":t.swatch}),` (`,Array.from(v.color).map(e=>f(e)).join(`, `),`)`]})]}),(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`dt`,{children:(0,L.jsx)(i,{text:t.opacity})}),(0,L.jsx)(`dd`,{children:f(v.opacity[0])})]})]}),y!==null&&(0,L.jsx)(`p`,{className:`implementation-blocked`,"data-blocked":y,children:(0,L.jsx)(i,{text:t.blocked(y)})}),(0,L.jsx)(`p`,{className:`muted`,children:t.sumCheck(f(Array.from(v.weight).reduce((e,t)=>e+t,0)+v.transmittance[_]))})]})]})}function H({text:e}){let t=e.batch,n=j.filter(e=>e.edges.join()===j[0].edges.join()),r=n.length,a=n[0].sigma.length,o=s({rays:r,bins:a,edges:n[0].edges,sigma:n.flatMap(e=>e.sigma),rgb:n.flatMap(e=>e.rgb.flat()),background:n.flatMap(e=>e.background)}),c=[`renderRays({`,`  rays: ${r}, bins: ${a},`,`  edges: [${n[0].edges.join(`, `)}],          // shared by every ray: [N+1]`,`  sigma: [${n.map(e=>e.sigma.map(e=>e===1/0?`Infinity`:e).join(`, `)).join(`,  `)}],   // [R, N]`,`  rgb: [...],                // [R, N, 3]`,`  background: [...],         // [R, 3]`,`})`].join(`
`);return(0,L.jsxs)(`details`,{className:`in-depth implementation-batch`,children:[(0,L.jsx)(`summary`,{children:t.summary}),(0,L.jsx)(`p`,{children:(0,L.jsx)(i,{text:t.intro})}),(0,L.jsx)(`h4`,{children:t.call}),(0,L.jsx)(`pre`,{className:`code-block implementation-call`,children:(0,L.jsx)(`code`,{children:c})}),(0,L.jsx)(`h4`,{children:t.shapes}),(0,L.jsx)(`ul`,{className:`implementation-shapes`,children:(0,L.jsxs)(`li`,{children:[(0,L.jsx)(`code`,{children:`alpha`}),`, `,(0,L.jsx)(`code`,{children:`weight`}),`: [`,r,`, `,a,`] · `,(0,L.jsx)(`code`,{children:`transmittance`}),`: [`,r,`, `,a+1,`] · `,(0,L.jsx)(`code`,{children:`opacity`}),`: [`,r,`] · `,(0,L.jsx)(`code`,{children:`color`}),`: [`,r,`, 3]`]})}),(0,L.jsx)(`ul`,{className:`implementation-batch-results`,children:n.map((n,r)=>{let i=Array.from(o.color.subarray(r*3,r*3+3));return(0,L.jsxs)(`li`,{"data-batch-ray":n.id,children:[(0,L.jsx)(`span`,{className:`implementation-swatch`,style:{background:R(i)},"aria-hidden":`true`}),` `,t.ray(r,e.oneRay.presets[n.id]),`: `,(0,L.jsxs)(`code`,{children:[`color = (`,i.map(e=>f(e)).join(`, `),`)`]}),`, `,(0,L.jsxs)(`code`,{children:[`opacity = `,f(o.opacity[r])]})]},n.id)})})]})}function U({file:e,language:t,marked:n}){let r=e.source.replace(/\n$/,``).split(`
`);return(0,L.jsx)(`pre`,{className:`code-block`,tabIndex:0,"aria-label":e.path,children:(0,L.jsx)(`code`,{children:r.map((e,r)=>(0,L.jsxs)(`span`,{className:`code-line${n.has(r+1)?` code-line-marked`:``}`,children:[(0,L.jsx)(`span`,{className:`code-gutter`,"aria-hidden":`true`,children:r+1}),l(e,t).map((e,t)=>(0,L.jsx)(`span`,{className:`code-${e.kind}`,children:e.text},t)),`
`]},r))})})}function W({text:e}){let t=e.tracks,[n,r]=(0,u.useState)(`typescript`),[i,a]=(0,u.useState)(null);return(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`h3`,{children:t.heading}),(0,L.jsx)(`p`,{children:t.intro}),(0,L.jsx)(`div`,{className:`perspective-options implementation-tabs`,role:`group`,"aria-label":t.tabsLabel,children:M.map(e=>(0,L.jsx)(`button`,{type:`button`,className:`perspective-option${e.id===n?` perspective-selected`:``}`,"aria-pressed":e.id===n,"data-track":e.id,onClick:()=>r(e.id),children:t.names[e.id]},e.id))}),M.map(e=>{let r=new Set(Object.values(I(e.shown.source,e.language)).flat()),o=P[e.id],s=e.shown.source.replace(/\n$/,``).split(`
`).length;return(0,L.jsxs)(`div`,{className:`implementation-track-panel`,"data-track-panel":e.id,hidden:e.id!==n,children:[(0,L.jsx)(`p`,{children:t.roles[e.id]}),(0,L.jsxs)(`div`,{className:`implementation-scope`,children:[(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`h4`,{children:t.supports}),(0,L.jsx)(`ul`,{children:t.scope[e.id].supports.map(e=>(0,L.jsx)(`li`,{children:e},e))})]}),(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`h4`,{children:t.notIncluded}),(0,L.jsx)(`ul`,{children:t.scope[e.id].notIncluded.map(e=>(0,L.jsx)(`li`,{children:e},e))})]})]}),(0,L.jsx)(`p`,{className:`muted`,children:t.checked(o.date,o.environment,o.result)}),(0,L.jsx)(`h4`,{children:t.run}),e.commands.length>0?(0,L.jsx)(`pre`,{className:`code-block implementation-commands`,children:(0,L.jsx)(`code`,{children:e.commands.join(`
`)})}):(0,L.jsx)(`p`,{className:`muted`,children:t.runInPage}),(0,L.jsxs)(`details`,{className:`code-notes implementation-code`,open:!0,children:[(0,L.jsx)(`summary`,{children:t.showCode(e.shown.path,s)}),(0,L.jsxs)(`div`,{className:`code-toolbar`,children:[(0,L.jsx)(`code`,{className:`code-file`,children:e.shown.path}),(0,L.jsx)(`button`,{type:`button`,className:`button button-secondary code-copy`,onClick:async()=>{try{await navigator.clipboard.writeText(e.shown.source),a({track:e.id,state:`done`})}catch{a({track:e.id,state:`failed`})}},children:i?.track===e.id&&i.state===`done`?t.copied:t.copy}),(0,L.jsx)(`span`,{className:`muted`,"aria-live":`polite`,children:i?.track===e.id&&i.state===`failed`?t.copyFailed:``})]}),(0,L.jsx)(U,{file:e.shown,language:e.language,marked:r})]})]},e.id)})]})}function G({text:e}){let t=e.equationMap,n=M.map(e=>I(e.shown.source,e.language));return(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`h3`,{children:t.heading}),(0,L.jsx)(`p`,{children:t.intro}),(0,L.jsx)(`div`,{className:`table-scroll`,children:(0,L.jsxs)(`table`,{className:`numbers-table implementation-map`,children:[(0,L.jsx)(`thead`,{children:(0,L.jsxs)(`tr`,{children:[(0,L.jsx)(`th`,{scope:`col`,children:t.columns.equation}),(0,L.jsx)(`th`,{scope:`col`,children:t.columns.meaning}),M.map(t=>(0,L.jsx)(`th`,{scope:`col`,title:t.shown.path,children:e.tracks.names[t.id]},t.id))]})}),(0,L.jsx)(`tbody`,{children:k.map(e=>(0,L.jsxs)(`tr`,{"data-equation":e.n,children:[(0,L.jsxs)(`th`,{scope:`row`,children:[`(`,e.n,`) `,(0,L.jsx)(a,{tex:e.tex})]}),(0,L.jsx)(`td`,{className:`implementation-meaning`,children:t.meanings[e.n]}),n.map((n,r)=>(0,L.jsx)(`td`,{children:n[e.n].length>0?t.line(n[e.n]):t.missing},M[r].id))]},e.n))})]})})]})}function K({text:e}){let t=e.verification,n=o([1,2,3,4,5],[Math.LN2,Math.log(4),0,Math.LN2],[1,0,0,1],.25),r=[[`w_1`,`1/2`,n.weights[0]],[`w_2`,`3/8`,n.weights[1]],[`w_3`,`0`,n.weights[2]],[`w_4`,`1/16`,n.weights[3]],[`A`,`15/16`,n.accumulatedOpacity]];return(0,L.jsxs)(`details`,{className:`in-depth implementation-verification`,children:[(0,L.jsx)(`summary`,{children:t.summary}),t.paragraphs.map(e=>(0,L.jsx)(`p`,{children:(0,L.jsx)(i,{text:e})},e)),(0,L.jsx)(`h4`,{children:t.exactHeading}),(0,L.jsx)(`p`,{children:(0,L.jsx)(i,{text:t.exactIntro})}),(0,L.jsx)(`div`,{className:`table-scroll`,children:(0,L.jsxs)(`table`,{className:`numbers-table implementation-exact`,children:[(0,L.jsx)(`thead`,{children:(0,L.jsxs)(`tr`,{children:[(0,L.jsx)(`th`,{scope:`col`}),(0,L.jsx)(`th`,{scope:`col`,children:t.expected}),(0,L.jsx)(`th`,{scope:`col`,children:t.computed})]})}),(0,L.jsx)(`tbody`,{children:r.map(([e,t,n])=>(0,L.jsxs)(`tr`,{children:[(0,L.jsx)(`th`,{scope:`row`,children:(0,L.jsx)(a,{tex:e})}),(0,L.jsx)(`td`,{children:t}),(0,L.jsx)(`td`,{children:(0,L.jsx)(`code`,{children:String(n)})})]},e))})]})}),(0,L.jsx)(`h4`,{children:t.toleranceHeading}),t.tolerance.map(e=>(0,L.jsx)(`p`,{children:(0,L.jsx)(i,{text:e})},e))]})}function q(e){let t=URL.createObjectURL(new Blob([e.source],{type:`text/plain;charset=utf-8`})),n=document.createElement(`a`);n.href=t,n.download=e.path.split(`/`).pop(),n.click(),setTimeout(()=>URL.revokeObjectURL(t),0)}function J({text:e}){let t=e.downloads,n=(e,n,r)=>(0,L.jsxs)(`div`,{className:`implementation-download-group`,children:[(0,L.jsx)(`h4`,{children:e}),(0,L.jsx)(`ul`,{children:n.map(e=>(0,L.jsx)(`li`,{children:(0,L.jsx)(`button`,{type:`button`,className:`button button-secondary`,"aria-label":t.download(e.path),"data-download":e.path,onClick:()=>q(e),children:e.path})},e.path))})]},r),r=[`volume-rendering/`,...[...N,...M.flatMap(e=>e.files)].map(e=>`  ${e.path}`)].join(`
`);return(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`h3`,{children:t.heading}),(0,L.jsx)(`p`,{children:t.intro}),(0,L.jsxs)(`div`,{className:`implementation-downloads`,children:[n(t.shared,N,`shared`),M.map(t=>n(e.tracks.names[t.id],t.files,t.id))]}),(0,L.jsxs)(`details`,{className:`code-notes`,children:[(0,L.jsx)(`summary`,{children:t.layout}),(0,L.jsx)(`pre`,{className:`code-block`,children:(0,L.jsx)(`code`,{children:r})})]}),(0,L.jsx)(`p`,{className:`muted implementation-license`,children:t.license})]})}function Y({text:e}){let t=e.exercises;return(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`h3`,{children:t.heading}),(0,L.jsx)(`p`,{className:`muted`,children:t.intro}),(0,L.jsx)(`ol`,{className:`implementation-exercises`,children:t.items.map(e=>(0,L.jsxs)(`li`,{children:[(0,L.jsx)(`p`,{children:(0,L.jsx)(i,{text:e.question})}),(0,L.jsxs)(`details`,{children:[(0,L.jsx)(`summary`,{children:t.lookFor}),(0,L.jsx)(`p`,{children:(0,L.jsx)(i,{text:e.lookFor})})]})]},e.question))})]})}function X({text:e}){let t=e.connections,r=n(`volume-rendering`);return(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`h3`,{children:t.heading}),(0,L.jsxs)(`ul`,{className:`implementation-connections`,children:[(0,L.jsx)(`li`,{children:(0,L.jsx)(`a`,{href:`${r}?view=math`,children:t.math})}),(0,L.jsx)(`li`,{children:(0,L.jsx)(`a`,{href:`${r}?view=visual`,children:t.playground})}),(0,L.jsx)(`li`,{children:(0,L.jsx)(`a`,{href:n(`integrals-and-sums`),children:t.integrals})}),(0,L.jsx)(`li`,{children:(0,L.jsx)(`a`,{href:n(`nerf`),children:t.nerf})}),(0,L.jsx)(`li`,{children:(0,L.jsx)(`a`,{href:`#/research`,children:t.research})}),(0,L.jsxs)(`li`,{children:[t.papers,` `,[c.max1995,c.nerf].map(e=>(0,L.jsxs)(`a`,{href:e.url,target:`_blank`,rel:`noopener noreferrer`,className:`implementation-paper`,children:[e.citation,` ↗`]},e.id))]})]})]})}export{z as default};