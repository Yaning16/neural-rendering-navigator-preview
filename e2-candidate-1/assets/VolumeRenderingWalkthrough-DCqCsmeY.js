import{n as e,t}from"./jsx-runtime-jO97T933.js";import{H as n,f as r,j as i,o as a,p as o,s}from"./index-CkxhiCaL.js";import{t as c}from"./highlight-BNfPwWWJ.js";var l=e(),u={en:{heading:`Compositing a ray in C++`,ray:{label:`Ray`,presets:{"ray-a":`Ray A (dense)`,"ray-b":`Ray B (faint)`,opaque:`Opaque first bin`,unequal:`Unequal bins`},densitiesLabel:`Densities`,densityLabel:e=>`Density of bin ${e}`,infinityHint:`Type “Infinity” for a fully opaque bin.`,invalidDensity:`Enter a number ≥ 0, or Infinity.`},snippet:{file:`cpp/volume_rendering.hpp`,equations:`Computes`,gap:`⋮`},mathLink:`Where the formulas come from: Mathematics view`,steps:{objective:{heading:`What the function computes`,lead:`For one pixel’s ray, already split into bins, the function returns the color that reaches the camera. Each bin brings a density and an emitted RGB color, and a background sits behind the last bin.`,notes:[`The inputs are plain arrays: $N + 1$ edges, $N$ densities and $N$ colors. The result keeps every intermediate array as well as the color, because renderers use them: the weights give depth, and NeRF uses them to decide where to sample again.`,`Inputs that break the contract, such as edges that don’t increase or a negative density, throw an exception instead of being repaired.`,`The code is a C++17 header with no dependencies, written like CPU rendering code. The numbers on this page come from a TypeScript version with the same numerical contract (optical depth summed, then exponentiated), which runs in your browser and is checked against the same reference values.`]},bins:{heading:`The ray as bins`,lead:"`render_ray` starts after sampling: the caller has already placed the bin edges along the ray and looked up one density and one color for each bin. In NeRF a network supplies those values; here the ray control below does. Choosing the edges and samples is part of the Mathematics view.",notes:["The equations number bins from 1, the arrays from 0. `edges[k]` is $b_k$, but bin $i$ is stored at index $i - 1$: the loop’s index `i` handles $[b_i, b_{i+1})$, which the equations call bin $i + 1$. The same shift applies to `sigma`, `alpha`, `weight` and `transmittance`.",`The function receives edges rather than sample positions and takes each width as a difference, so bins can have any widths; this module’s examples use equal ones.`,`NeRF’s code measures widths between neighboring samples instead, which leaves the last sample without one. It gives that sample a width of $10^{10}$, so the far end of the ray behaves as fully opaque: a decision to look for when reading a NeRF implementation.`]},opacity:{heading:`Opacity of a bin`,notes:["Written literally, `1.0 - std::exp(-x)` subtracts two nearly equal numbers when a bin is thin. For $x = 10^{-12}$ it gives $9.99978 \\times 10^{-13}$, wrong in the fifth significant digit, while `-std::expm1(-x)` keeps full precision. Thin bins are common: sampling faint fog finely makes every $x$ small.",`The same function covers the opposite limit. An infinite density gives exactly 1, a fully opaque bin, without a NaN.`],task:{question:`Enter 1e-12 as the first density.`,lookFor:`Its opacity stays equal to its optical thickness, $10^{-12}$, to the digits shown: $1 - e^{-x} \\approx x$ for tiny $x$, and expm1 keeps that.`}},transmittance:{heading:`Light reaching each bin`,notes:[`T is computed before the bin’s own thickness is added, so bin $i$ is dimmed only by the bins in front of it. Adding first is a classic off-by-one error: every bin would also dim itself.`,"The method multiplies by $1 - \\alpha$ bin by bin; the code keeps the running sum $\\tau$ of optical thicknesses and takes $T = e^{-\\tau}$. The values agree, and keeping $\\tau$ lets the last step compute the opacity from the same sum without subtracting nearly equal numbers. NeRF’s code uses the product, as an exclusive cumulative product of $1 - \\alpha + 10^{-10}$ that never reaches exactly zero; nerfstudio’s `get_weights` uses the sum, `exp(-cumsum(δσ))`."],task:{question:`Choose “Opaque first bin”.`,lookFor:`After bin 1, $\\tau$ is infinite and every later $T$ is exactly 0.`}},weights:{heading:`Weights and front-to-back accumulation`,notes:[`Front-to-back order means T is known before each bin is reached, which is what makes stopping early possible: once T is tiny, nothing behind can change the pixel much. The 3D Gaussian Splatting rasterizer stops when $T(1 - \\alpha)$ would fall below 0.0001 and skips splats with $\\alpha$ below 1/255. This function visits every bin, so its result is exact for the model.`],task:{question:"In `cpp/example.cpp` (under Source and downloads), split bin 2 of ray A into two half-width bins with the same density and color: edges `{2, 3, 3.5, 4, 5}`, densities `{0.5, 1.0, 1.0, 2.0}`, and bin 2’s color twice. Then run `make example`.",lookFor:`The list of weights gets longer, but the color, the opacity and the light left for the background don’t change: a uniform slab absorbs $1 - e^{-\\sigma L}$ however it is divided.`}},background:{heading:`The background`,notes:["The last entry, `transmittance[N]`, is $T_{N+1}$: the light left after the last bin.","Dropping this term is a common bug with faint volumes, which then turn black instead of see-through. NeRF’s code adds a white background as `rgb + (1 - acc)`, the same term written with the accumulated opacity."]},pixel:{heading:`The pixel and the other outputs`,notes:[`The accumulated opacity comes from $\\tau$ through expm1 again, so a nearly transparent ray still gets an accurate small value. It equals the sum of the weights.`,"The exact depth uses the average stopping position inside each bin, a fraction $\\varphi(x) = 1/x - 1/(e^x - 1)$ of its width past the front edge (derived in the Mathematics view). For a thin bin the two terms are huge and nearly equal. `std::expm1` keeps $e^x - 1$ accurate, as it did for the opacity, but it can’t prevent the subtraction from cancelling: at $x = 10^{-8}$ the terms are $10^8$ and $99{,}999{,}999.5$, and the closed form gives $0.5000000149$ instead of $0.4999999992$. Below $x = 10^{-3}$ the code uses the series $\\tfrac12 - x/12 + x^3/720$ instead; its first omitted term, $x^5/30240$, is below $10^{-19}$ there. Writing `std::exp(x) - 1.0` instead of expm1 would make it worse: at the same $x$ the result is $-0.61$.","The conditional depth exists only when $A > 0$, hence `std::optional`."]},renderers:{heading:`Reading real renderers`,lead:`This function is the compositing step of a volume renderer, for one ray. A full renderer also generates rays from a camera, finds where each ray enters and leaves the volume, chooses where to sample, looks up density and color in a grid, a sparse volume or a neural network, and does this for millions of rays at once. These places show those decisions in real code:`,notes:[],task:{question:`Write the loop yourself in any language and compare your numbers with ray A’s table.`,lookFor:`Ray A gives $T = 1, 0.606531, 0.223130$, leaves $0.030197$ for the background, and colors the pixel $0.623756$ on a black background.`}}},lookFor:`What to look for`,values:{heading:`For this ray`,widths:`Widths $\\delta_i$`,thickness:`Optical thickness $x_i$`,alpha:`Opacity $\\alpha_i$`,transmittance:`Light reaching each bin $T_i$`,weights:`Weights $w_i$`,background:`Left for the background $T_{N+1}$`},table:{columns:{bin:`Bin`,length:`Length $\\delta_i$`,density:`Density $\\sigma_i$`,thickness:`Thickness $x_i$`,opacity:`Opacity $\\alpha_i$`,transmittance:`Light in $T_i$`,weight:`Weight $w_i$`,contribution:`Contribution $w_i\\,\\mathbf c_i$`},background:`Background, weighted by $T_{N+1}$`,total:`Pixel color $\\mathbf C$`,opacity:`Accumulated opacity $A$`,sumCheck:e=>`Weights plus leftover light: ${e}.`,swatch:`Computed pixel color`,blocked:e=>`Bin ${e} has opacity 1: it stops all the light that reaches it, so every bin behind it has $T = 0$ and weight 0, whatever its density or color, and the background gets nothing either.`},references:{items:{nerf:{title:`NeRF, run_nerf.py, raw2outputs`,lookFor:`The $10^{10}$ width of the last sample, the exclusive cumulative product with $+10^{-10}$, and the white background added as rgb + (1 − acc).`},nerfstudio:{title:`nerfstudio, cameras/rays.py, RaySamples.get_weights`,lookFor:`Transmittance as exp(−cumsum(δσ)), the sum form, computed for whole batches of rays at once.`},gaussian:{title:`3D Gaussian Splatting rasterizer, forward.cu, renderCUDA`,lookFor:`Front-to-back accumulation on the GPU, with α clamped to 0.99, splats below 1/255 skipped, and the loop ending once T would fall below 0.0001.`},pbrt:{title:`Physically Based Rendering (4th edition), §11.2 Transmittance`,lookFor:`What replaces fixed bins in a physically based renderer: transmittance estimated by ratio and delta tracking in media of varying density, together with scattering, which this model leaves out.`},shader:{title:`This site’s playground shader`,lookFor:`The same loop in GLSL, in float32, with a plain 1 − exp: there float32 rounding is the larger error.`}}},source:{heading:`Source and downloads`,cpp:`The complete header, with its tests, an example that prints ray A, and a Makefile.`,run:`Build and run`,others:{typescript:`TypeScript: the version that runs in this page, the playground’s CPU check and the Volume Rendering Lab.`,numpy:`NumPy: the same computation over arrays of shape $(R, N)$ for $R$ rays at once, the layout of PyTorch NeRF code.`},showCode:(e,t)=>`${e} (${t} lines)`,copy:`Copy code`,copied:`Copied`,copyFailed:`Copying isn’t available here; select the code instead.`,downloadsLabel:`Files`,download:e=>`Download ${e}`,shared:`Specification and reference values`,license:`Shared for reading and running; no reuse license is granted.`,packageHeading:`Reproduction package`,packageText:`One folder with the C++, NumPy and TypeScript code, their tests, the specification and the reference values, arranged so the tests find the fixtures. Extract it and follow its README.md.`,packageButton:`Download the reproduction package (.zip)`,filesHeading:`Single files`},verification:{summary:`How the results are checked`,paragraphs:[`No implementation checks itself against another. A language-neutral specification defines the computation, and a separate program computes the expected answers at 60 significant digits from the definitions alone. All three implementations must reproduce them.`,`Thirteen cases cover the module’s worked rays, a slab split into 1, 4 and 16 bins, an empty ray, an infinitely dense bin, a bin of optical thickness $10^{-12}$, unequal bins, bright (HDR) colors and a 64-bin ray. Analytic checks come on top: a uniform slab gives $A = 1 - e^{-\\sigma L}$ however it is split, stretching $t$ while shrinking $\\sigma$ changes nothing, and weights plus leftover light always add up to 1.`,`The intermediate quantities are checked as well as the final color, so an error that happens to cancel in the pixel is still caught. Deliberately broken versions (computing $1 - e^{-x}$ directly, or a transmittance off by one part in a billion) fail these tests.`],exactHeading:`A case you can check by hand`,exactIntro:`With densities $\\ln 2$, $\\ln 4$, $0$ and $\\ln 2$ over bins of length 1, the opacities are $1/2$, $3/4$, $0$ and $1/2$, so the weights are simple fractions:`,expected:`Exact`,computed:`Computed here`,toleranceHeading:`Tolerance`,tolerance:[`Agreement means $|a - e| \\le 10^{-300} + 10^{-12}\\,|e|$. The relative part leaves room for rounding in binary64 arithmetic and for different but equivalent summation orders in the three languages.`,`The absolute part is tiny on purpose: a small value such as an opacity of $10^{-12}$ must still match relatively, so a formula that loses precision can’t pass as “close to zero”. Expected zeros must come out as zero.`,`This is an acceptance test on these cases, not a promise of 12 correct digits for every possible input.`]}},"zh-CN":{heading:`用 C++ 沿一条光线合成`,ray:{label:`光线`,presets:{"ray-a":`光线 A（较密）`,"ray-b":`光线 B（较淡）`,opaque:`第一个区间不透明`,unequal:`不等宽区间`},densitiesLabel:`密度`,densityLabel:e=>`第 ${e} 个区间的密度`,infinityHint:`输入“Infinity”表示完全不透明的区间。`,invalidDensity:`请输入不小于 0 的数，或 Infinity。`},snippet:{file:`cpp/volume_rendering.hpp`,equations:`计算`,gap:`⋮`},mathLink:`公式的来历：数学视角`,steps:{objective:{heading:`这个函数算什么`,lead:`给定一个像素的光线，并且已经分好区间，函数返回到达相机的颜色。每个区间带有密度和发出的 RGB 颜色，最后一个区间后面是背景。`,notes:[`输入都是普通数组：$N + 1$ 个边界、$N$ 个密度和 $N$ 个颜色。结果里除了颜色，还保留了所有中间数组，因为渲染器会用到它们：权重可以算深度，NeRF 也靠权重决定下一轮在哪里采样。`,`不符合约定的输入，比如边界不递增或密度为负，会抛出异常，而不是被悄悄修正。`,`代码是一个不依赖任何库的 C++17 头文件，写法和 CPU 渲染代码一致。本页上的数字由一个数值约定相同（先累加光学厚度，再取指数）的 TypeScript 版本在浏览器中算出，并与同一组参考值核对过。`]},bins:{heading:`把光线分成区间`,lead:"`render_ray` 是在采样之后才开始工作的：调用者已经沿光线定好了区间边界，并为每个区间查出一个密度和一个颜色。在 NeRF 里，这些值由神经网络给出；在这里，由下面的光线控件给出。怎样选边界和采样点，属于数学视角的内容。",notes:["公式里的区间从 1 开始编号，数组下标从 0 开始。`edges[k]` 就是 $b_k$，但第 $i$ 个区间存放在下标 $i - 1$ 处：循环下标 `i` 处理的是 $[b_i, b_{i+1})$，也就是公式里的第 $i + 1$ 个区间。`sigma`、`alpha`、`weight` 和 `transmittance` 都是这样错开一位。",`函数接收的是区间边界，而不是采样点的位置，每个区间的宽度取相邻边界之差，所以区间可以宽窄不一；本模块的例子用的是等宽区间。`,`NeRF 的代码改用相邻采样点之间的距离作宽度，这样最后一个采样点就没有宽度了。代码给它的宽度是 $10^{10}$，于是光线的远端相当于完全不透明。读 NeRF 的实现时，值得留意这个处理。`]},opacity:{heading:`一个区间的不透明度`,notes:["如果照字面写成 `1.0 - std::exp(-x)`，区间很薄时就是两个几乎相等的数相减。$x = 10^{-12}$ 时，它给出 $9.99978 \\times 10^{-13}$，第五位有效数字就错了；`-std::expm1(-x)` 则保持完整的精度。薄区间很常见：对淡雾细密采样，每个 $x$ 都很小。",`同一个函数也能处理另一端的极限：密度为无穷大时结果恰好是 1，即完全不透明的区间，不会出现 NaN。`],task:{question:`把第一个密度改成 1e-12。`,lookFor:`在显示的位数内，它的不透明度仍然等于光学厚度 $10^{-12}$：$x$ 很小时 $1 - e^{-x} \\approx x$，expm1 保住了这一点。`}},transmittance:{heading:`到达每个区间的光`,notes:[`T 是在加上本区间的厚度之前算的，所以第 $i$ 个区间只被它前面的区间遮挡。先加再算是典型的差一错误：每个区间都会把自己也挡掉一部分。`,"方法里逐个乘上 $1 - \\alpha$；代码则累加光学厚度的和 $\\tau$，再取 $T = e^{-\\tau}$。两者的值一致，而保留 $\\tau$ 的好处是，最后一步可以直接用同一个和算出不透明度，不必把两个几乎相等的数相减。NeRF 的代码用的是连乘：对 $1 - \\alpha + 10^{-10}$ 求不含当前项的累积乘积，这样 T 永远不会恰好为零；nerfstudio 的 `get_weights` 用的是求和：`exp(-cumsum(δσ))`。"],task:{question:`选择“第一个区间不透明”。`,lookFor:`过了第 1 个区间，$\\tau$ 变成无穷大，之后每个区间的 T 都恰好是 0。`}},weights:{heading:`权重与由前到后的累加`,notes:[`由前到后计算，意味着走到每个区间时 T 已经知道了，提前停止正是靠这一点：T 一旦很小，后面的东西就几乎不能再改变像素。3D 高斯泼溅的光栅化程序在 $T(1 - \\alpha)$ 将要低于 0.0001 时停止，并跳过 $\\alpha$ 小于 1/255 的高斯。本函数会走完所有区间，所以对这个模型来说结果是精确的。`],task:{question:"在 `cpp/example.cpp`（见“源代码与下载”）里，把光线 A 的第 2 个区间分成两个宽度减半、密度和颜色都不变的区间：边界改为 `{2, 3, 3.5, 4, 5}`，密度改为 `{0.5, 1.0, 1.0, 2.0}`，第 2 个区间的颜色写两次。然后运行 `make example`。",lookFor:`权重列表变长了，但颜色、不透明度和留给背景的光都不变：均匀的一层不论怎样划分，吸收的都是 $1 - e^{-\\sigma L}$。`}},background:{heading:`背景`,notes:["最后一项 `transmittance[N]` 就是 $T_{N+1}$：走过最后一个区间后剩下的光。","漏掉这一项，是处理淡薄体积时的常见错误：本该透出背景的地方会变成黑色。NeRF 的代码用 `rgb + (1 - acc)` 加上白色背景，这是用累积不透明度写出的同一项。"]},pixel:{heading:`像素与其他输出`,notes:[`累积不透明度同样由 $\\tau$ 经 expm1 算出，所以几乎透明的光线也能得到准确的小数值；它等于权重之和。`,"精确深度用到每个区间里的平均停止位置：距前边界 $\\varphi(x) = 1/x - 1/(e^x - 1)$ 倍宽度处（推导见数学视角）。区间很薄时，这两项都非常大，而且几乎相等。`std::expm1` 能让 $e^x - 1$ 保持准确，就像计算不透明度时那样，但它挡不住这次相减带来的抵消：$x = 10^{-8}$ 时两项分别是 $10^8$ 和 $99{,}999{,}999.5$，闭式给出 $0.5000000149$，而正确值是 $0.4999999992$。所以在 $x < 10^{-3}$ 时，代码改用级数 $\\tfrac12 - x/12 + x^3/720$；在那里，第一个略去的项 $x^5/30240$ 小于 $10^{-19}$。如果不用 expm1 而写成 `std::exp(x) - 1.0`，情况更糟：同样的 $x$ 会得到 $-0.61$。","条件深度只在 $A > 0$ 时存在，所以用了 `std::optional`。"]},renderers:{heading:`读真正的渲染器`,lead:`这个函数是体积渲染器中对一条光线做合成的那一步。完整的渲染器还要从相机生成光线，找出光线进入和离开体积的位置，决定在哪里采样，从网格、稀疏体积或神经网络中查出密度和颜色，并且对上百万条光线同时做这些事。下面这些地方，能看到真实代码里的这些取舍：`,notes:[],task:{question:`用任意一种语言自己写出这个循环，再和光线 A 的表格对照。`,lookFor:`光线 A 的 $T = 1, 0.606531, 0.223130$，留给背景 $0.030197$；背景为黑色时像素值是 $0.623756$。`}}},lookFor:`值得留意的地方`,values:{heading:`这条光线`,widths:`宽度 $\\delta_i$`,thickness:`光学厚度 $x_i$`,alpha:`不透明度 $\\alpha_i$`,transmittance:`到达各区间的光 $T_i$`,weights:`权重 $w_i$`,background:`留给背景的光 $T_{N+1}$`},table:{columns:{bin:`区间`,length:`长度 $\\delta_i$`,density:`密度 $\\sigma_i$`,thickness:`厚度 $x_i$`,opacity:`不透明度 $\\alpha_i$`,transmittance:`到达的光 $T_i$`,weight:`权重 $w_i$`,contribution:`贡献 $w_i\\,\\mathbf c_i$`},background:`背景，按 $T_{N+1}$ 加权`,total:`像素颜色 $\\mathbf C$`,opacity:`累积不透明度 $A$`,sumCheck:e=>`权重加上剩下的光：${e}。`,swatch:`算出的像素颜色色块`,blocked:e=>`第 ${e} 个区间的不透明度为 1：到达它的光全部停在这里，所以它后面每个区间的 $T = 0$、权重为 0，不论密度和颜色是多少；背景也得不到任何光。`},references:{items:{nerf:{title:`NeRF：run_nerf.py 中的 raw2outputs`,lookFor:`最后一个采样点的宽度 $10^{10}$；加了 $10^{-10}$ 的不含当前项的累积乘积；以及用 rgb + (1 − acc) 加上的白色背景。`},nerfstudio:{title:`nerfstudio：cameras/rays.py 中的 RaySamples.get_weights`,lookFor:`透射率写成 exp(−cumsum(δσ))，即求和形式，并且一次处理一整批光线。`},gaussian:{title:`3D 高斯泼溅的光栅化程序：forward.cu 中的 renderCUDA`,lookFor:`在 GPU 上由前到后累加：α 被限制在 0.99 以内，小于 1/255 的高斯被跳过，T 将要低于 0.0001 时循环结束。`},pbrt:{title:`Physically Based Rendering（第 4 版）§11.2 Transmittance`,lookFor:`基于物理的渲染器用什么代替固定的区间：在密度变化的介质中用 ratio tracking 和 delta tracking 估计透射率，并且考虑本模型没有包括的散射。`},shader:{title:`本站演练场的着色器`,lookFor:`同一个循环用 GLSL 写成，使用 float32 和普通的 1 − exp：在那里，float32 的舍入才是更大的误差来源。`}}},source:{heading:`源代码与下载`,cpp:`完整的头文件，连同测试、打印光线 A 的示例程序和 Makefile。`,run:`编译与运行`,others:{typescript:`TypeScript：在本页、演练场的 CPU 校验和体积渲染实验室中运行的版本。`,numpy:`NumPy：对形状为 $(R, N)$ 的数组一次计算 $R$ 条光线，与 PyTorch 写的 NeRF 代码布局相同。`},showCode:(e,t)=>`${e}（${t} 行）`,copy:`复制代码`,copied:`已复制`,copyFailed:`这里无法复制，请直接选中代码。`,downloadsLabel:`文件`,download:e=>`下载 ${e}`,shared:`规范与参考值`,license:`供阅读和运行；未授予再使用许可。`,packageHeading:`复现包`,packageText:`一个文件夹，包含 C++、NumPy 和 TypeScript 代码及其测试、规范和参考值，目录结构保证测试能找到参考数据。解压后按其中的 README.md 操作。`,packageButton:`下载复现包（.zip）`,filesHeading:`单个文件`},verification:{summary:`结果怎样检验`,paragraphs:[`没有哪个实现是拿另一个实现来检验自己的。一份与语言无关的规范定义了这个计算，另一个独立的程序只根据定义、以 60 位有效数字算出期望结果。三种实现都必须重现这些结果。`,`共有 13 个测试用例：本模块的示例光线、分成 1、4、16 个区间的均匀薄片、空光线、密度无穷大的区间、光学厚度为 $10^{-12}$ 的区间、不等宽区间、明亮的 HDR 颜色，以及有 64 个区间的光线。此外还有解析检验：均匀薄片不论怎样划分，都有 $A = 1 - e^{-\\sigma L}$；把 $t$ 拉长同时把 $\\sigma$ 缩小，结果不变；权重加上剩下的光总是等于 1。`,`检验的不只是最终颜色，还有每个中间量，所以即使某个错误恰好在像素里相互抵消，也会被发现。故意改坏的版本（直接计算 $1 - e^{-x}$，或透射率偏差十亿分之一）都无法通过这些测试。`],exactHeading:`一个可以手算的例子`,exactIntro:`区间长度为 1、密度依次为 $\\ln 2$、$\\ln 4$、$0$、$\\ln 2$ 时，不透明度是 $1/2$、$3/4$、$0$、$1/2$，所以权重都是简单的分数：`,expected:`精确值`,computed:`本页算出`,toleranceHeading:`容差`,tolerance:[`“一致”的意思是 $|a - e| \\le 10^{-300} + 10^{-12}\\,|e|$。相对项为二进制 64 位浮点运算中的舍入误差，以及三种语言中不同但等价的求和顺序留出了余地。`,`绝对项特意取得极小：像 $10^{-12}$ 这样小的不透明度也必须在相对意义上一致，这样损失精度的公式就不能以“接近零”蒙混过关。期望值为零的量必须算出零。`,`这是针对这些用例的验收检验，并不保证对所有可能的输入都有 12 位正确数字。`]}}};function d(e,t=6){return e===1/0?`∞`:Number.isNaN(e)?`—`:e===0?`0`:Number(e.toPrecision(t)).toString()}function f(e){let t=e.trim();if(/^\+?(infinity|inf|∞)$/i.test(t))return 1/0;if(t===``||!/^[+]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t))return null;let n=Number(t);return Number.isFinite(n)&&n>=0?n:null}function p(e){for(let t=0;t<e.length-1;t++)if(e[t]===1)return t+1;return null}var m=`volume-rendering-reproduction`,h=`${m}.zip`,g=[{path:`README.md`,source:`implementations/volume-rendering/README.md`},{path:`NOTICE.md`,source:`implementations/volume-rendering/NOTICE.md`},{path:`SPEC.md`,source:`implementations/volume-rendering/SPEC.md`},{path:`cpp/Makefile`,source:`implementations/volume-rendering/cpp/Makefile`},{path:`cpp/README.md`,source:`implementations/volume-rendering/cpp/README.md`},{path:`cpp/example.cpp`,source:`implementations/volume-rendering/cpp/example.cpp`},{path:`cpp/test_volume_rendering.cpp`,source:`implementations/volume-rendering/cpp/test_volume_rendering.cpp`},{path:`cpp/volume_rendering.hpp`,source:`implementations/volume-rendering/cpp/volume_rendering.hpp`},{path:`fixtures/generate_fixtures.py`,source:`implementations/volume-rendering/fixtures/generate_fixtures.py`},{path:`fixtures/volume-rendering.v1.json`,source:`implementations/volume-rendering/fixtures/volume-rendering.v1.json`},{path:`fixtures/volume-rendering.v1.txt`,source:`implementations/volume-rendering/fixtures/volume-rendering.v1.txt`},{path:`python/README.md`,source:`implementations/volume-rendering/python/README.md`},{path:`python/requirements.txt`,source:`implementations/volume-rendering/python/requirements.txt`},{path:`python/test_volume_rendering.py`,source:`implementations/volume-rendering/python/test_volume_rendering.py`},{path:`python/volume_rendering.py`,source:`implementations/volume-rendering/python/volume_rendering.py`},{path:`typescript/README.md`,source:`implementations/volume-rendering/typescript/README.md`},{path:`typescript/check_fixtures.ts`,source:`implementations/volume-rendering/typescript/check_fixtures.ts`},{path:`typescript/example.ts`,source:`implementations/volume-rendering/typescript/example.ts`},{path:`typescript/volumeRendering.ts`,source:`src/math/volumeRendering.ts`}],ee=(()=>{let e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function _(e){let t=4294967295;for(let n=0;n<e.length;n++)t=ee[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function v(e){let t=new TextEncoder,n=2048,r=[],i=[],a=0;for(let o of e){let e=t.encode(o.path),s=t.encode(o.content),c=_(s),l=new Uint8Array(30+e.length+s.length),u=new DataView(l.buffer);u.setUint32(0,67324752,!0),u.setUint16(4,20,!0),u.setUint16(6,n,!0),u.setUint16(8,0,!0),u.setUint16(10,0,!0),u.setUint16(12,33,!0),u.setUint32(14,c,!0),u.setUint32(18,s.length,!0),u.setUint32(22,s.length,!0),u.setUint16(26,e.length,!0),u.setUint16(28,0,!0),l.set(e,30),l.set(s,30+e.length);let d=new Uint8Array(46+e.length),f=new DataView(d.buffer);f.setUint32(0,33639248,!0),f.setUint16(4,788,!0),f.setUint16(6,20,!0),f.setUint16(8,n,!0),f.setUint16(10,0,!0),f.setUint16(12,0,!0),f.setUint16(14,33,!0),f.setUint32(16,c,!0),f.setUint32(20,s.length,!0),f.setUint32(24,s.length,!0),f.setUint16(28,e.length,!0),f.setUint16(30,0,!0),f.setUint16(32,0,!0),f.setUint16(34,0,!0),f.setUint16(36,0,!0),f.setUint32(38,33188<<16>>>0,!0),f.setUint32(42,a,!0),d.set(e,46),r.push(l),i.push(d),a+=l.length}let o=i.reduce((e,t)=>e+t.length,0),s=new Uint8Array(22),c=new DataView(s.buffer);c.setUint32(0,101010256,!0),c.setUint16(8,e.length,!0),c.setUint16(10,e.length,!0),c.setUint32(12,o,!0),c.setUint32(16,a,!0);let l=new Uint8Array(a+o+s.length),u=0;for(let e of[...r,...i,s])l.set(e,u),u+=e.length;return l}function y(e){return v(g.map(t=>{let n=e[t.source];if(n===void 0)throw Error(`missing package source: ${t.source}`);return{path:`${m}/${t.path}`,content:n}}))}var b=`// Renders ray A from the Volume rendering module's worked example and prints every intermediate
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
    std::printf("bin  [b_i-1, b_i)  delta  sigma  x=sigma*delta  alpha     T_i       w_i\\n");
    for (std::size_t i = 0; i < sigma.size(); ++i) {  // array index i holds bin i + 1
        const double delta = edges[i + 1] - edges[i];
        std::printf("%3zu  [%g, %g)        %5.2f  %5.2f  %13.4f  %.6f  %.6f  %.6f\\n", i + 1, edges[i], edges[i + 1], delta, sigma[i],
                    sigma[i] * delta, r.alpha[i], r.transmittance[i], r.weight[i]);
    }
    std::printf("residual transmittance T_N+1 = %.6f (the background's share)\\n", r.transmittance.back());
    std::printf("accumulated opacity A      = %.6f\\n", r.opacity);
    std::printf("color C                    = (%.6f, %.6f, %.6f)\\n", r.color.r, r.color.g, r.color.b);
    std::printf("weighted depth D_w (exact) = %.6f, conditional depth D_c = %.6f\\n", r.depth_weighted_exact, *r.depth_conditional_exact);
}
`,x=`# Builds and runs the C++ volume-rendering reference. Written for standard C++17 (also C++20);
# tested only with Apple clang 21 on macOS arm64 (see README.md, "Verification record").
#   make test          C++17 build, then every check against the shared fixtures
#   make test-cxx20    the same as C++20
#   make example       prints ray A's intermediate quantities
#   make check         the project's own verification: warnings as errors (C++17 and C++20), then
#                      AddressSanitizer and UndefinedBehaviorSanitizer (needs a compiler that has them)
# The everyday targets report warnings without failing on them, so a compiler that warns about
# something new still builds; \`make check\` turns warnings into errors.
# Deliberately no -ffast-math: it assumes there are no infinities, and an opaque bin uses sigma = inf.
CXX      ?= c++
STD      ?= c++17
WARNINGS := -Wall -Wextra -Wpedantic -Wconversion
CXXFLAGS ?= -O2 $(WARNINGS)
FIXTURES := ../fixtures/volume-rendering.v1.txt
BUILD    ?= build

.PHONY: test test-cxx20 example check clean
test: $(BUILD)/test_$(STD)
	./$(BUILD)/test_$(STD) $(FIXTURES)

test-cxx20:
	$(MAKE) test STD=c++20

example: $(BUILD)/example
	./$(BUILD)/example

check:
	$(MAKE) test BUILD=build/strict CXXFLAGS="-O2 $(WARNINGS) -Werror"
	$(MAKE) test BUILD=build/strict CXXFLAGS="-O2 $(WARNINGS) -Werror" STD=c++20
	$(MAKE) example BUILD=build/strict CXXFLAGS="-O2 $(WARNINGS) -Werror"
	$(MAKE) test BUILD=build/sanitize CXXFLAGS="-O1 -g $(WARNINGS) -fsanitize=address,undefined -fno-sanitize-recover=undefined" STD=c++20

$(BUILD)/test_$(STD): test_volume_rendering.cpp volume_rendering.hpp
	mkdir -p $(BUILD)
	$(CXX) -std=$(STD) $(CXXFLAGS) -o $@ test_volume_rendering.cpp

$(BUILD)/example: example.cpp volume_rendering.hpp
	mkdir -p $(BUILD)
	$(CXX) -std=$(STD) $(CXXFLAGS) -o $@ example.cpp

clean:
	rm -rf build
`,S=`# Volume rendering in C++: single-ray RGB compositing

A standalone, header-only reference for the emission-absorption model in \`../SPEC.md\`. It is
standard C++17 (and also builds as C++20) with no dependencies beyond the standard library. It
computes the forward pass only: no gradients or backward pass.

- \`volume_rendering.hpp\`: \`render_ray(edges, sigma, emission, background)\` returns opacity,
  transmittance, weights, RGB color and depths. Equations VR-1 to VR-8 in its header comment are
  marked in the code.
- \`test_volume_rendering.cpp\`: checks the shared fixtures (computed independently at 60 digits),
  analytic results (exact fractions, Beer–Lambert subdivision and scale invariance, empty and
  opaque rays, the stable \`expm1\` form) and invariants on 2,000 seeded random rays. No test framework.
- \`example.cpp\`: prints every intermediate quantity for ray A of the Volume rendering module's
  worked example.

## Build and run

With a C++17 compiler and \`make\` (tested only with Apple clang 21 on macOS arm64; other
compilers are expected to work but haven't been tested):

\`\`\`bash
make test         # C++17
make test-cxx20   # the same as C++20
make example
make check        # the project's verification: warnings as errors, C++17 and C++20, sanitizers
\`\`\`

The everyday targets show warnings without stopping the build, so a compiler that warns about
something new still builds; \`make check\` treats warnings as errors and adds AddressSanitizer and
UndefinedBehaviorSanitizer.

Without \`make\`:

\`\`\`bash
c++ -std=c++17 -O2 -Wall -Wextra -Wpedantic -Wconversion -o test_volume_rendering test_volume_rendering.cpp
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
  \`1 - exp(-x)\` gives \`9.99978e-13\` instead of \`9.99999999e-13\`: it is wrong from the fifth significant
  digit, and the tests demonstrate this.
- **Colors** are \`Rgb\` values with \`+=\` and scalar \`*\`, as in a renderer's radiance accumulator.
  Any finite value is accepted, including HDR values above 1; physical radiance is non-negative.
- **Not included:** gradients and backward passes (forward pass only), GPU code, sample placement,
  ray marching through a field, early termination and acceleration structures.

## Verification record

| Date | Compiler | Standards | Flags | Result |
|---|---|---|---|---|
| 2026-12-05 | Apple clang 21.0.0 (arm64, macOS 26) | C++17, C++20 | \`-O2 -Wall -Wextra -Wpedantic -Wconversion -Werror\` | 208,211 checks, 0 failed |
| 2026-12-05 | Apple clang 21.0.0 | C++20 | \`-O1 -fsanitize=address,undefined\` | 208,211 checks, 0 failed |
| 2026-12-05 | | | | Mutation check: a naive \`1 - exp(-x)\` gives 12 failures; a 1e-9 transmittance error gives 6,304 |

| 2026-12-10 | Apple clang 21.0.0 (arm64, macOS 26) | C++17, C++20 | \`make check\` (strict warnings, then \`-O1 -g -fsanitize=address,undefined -fno-sanitize-recover=undefined\`) | 208,211 checks, 0 failed, in each build |

No other compiler (GCC, MSVC) or platform (Linux, Windows) has been tested.
`,C=`// Tests for volume_rendering.hpp, with no test framework. Three kinds of evidence:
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
    check(r.transmittance[0] == 1.0, id + ": T_1 = 1");
    check(std::fabs(weight_sum + residual - 1.0) <= 1e-12, id + ": sum of weights + residual = 1 (off by " + fmt(weight_sum + residual - 1.0) + ")");
    check(close(r.opacity, weight_sum, 1e-12, 1e-300), id + ": A = sum of weights");
    recomposed += residual * background;
    check(close(r.color.r, recomposed.r, 1e-12, 1e-15) && close(r.color.g, recomposed.g, 1e-12, 1e-15) && close(r.color.b, recomposed.b, 1e-12, 1e-15),
          id + ": C = sum w_i c_i + T_{N+1} c_bg");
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

    // Numerical stability: for x = 1e-12, 1 - exp(-x) is wrong from the fifth significant digit; -expm1(-x) is correct to the last digit.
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
`,w=`// Emission-absorption volume rendering along one ray: front-to-back RGB compositing over bins of
// constant density and emitted color. Standard C++17 (also builds as C++20), header-only, no
// dependencies beyond the standard library. Forward pass only: no gradients. Specification: ../SPEC.md
//
// The ray is split into N bins by edges b_0 < b_1 < ... < b_N. Bin i (i = 1..N) is [b_{i-1}, b_i); it
// has extinction sigma_i >= 0 (per unit of t) and emits radiance c_i (RGB, any finite value; physical
// radiance is >= 0, and HDR values above 1 are fine). Behind the far edge is a background. Equations are numbered VR-1..VR-8 (Volume rendering,
// ../SPEC.md); a paper's own equation numbers are always cited with the paper's name.
//
//   x_i     = sigma_i * (b_i - b_{i-1})          optical thickness of bin i            (VR-1)
//   tau_i   = x_1 + ... + x_{i-1}                optical depth in front of bin i       (VR-2)
//   T_i     = exp(-tau_i),  i = 1..N+1           transmittance reaching bin i          (VR-3)
//   alpha_i = 1 - exp(-x_i)                      opacity of bin i                      (VR-4)
//   w_i     = T_i * alpha_i                      probability of stopping in bin i      (VR-5)
//   C       = sum_i w_i c_i + T_{N+1} c_bg       pixel radiance                        (VR-6)
//   A       = 1 - exp(-tau_{N+1}) = sum_i w_i    accumulated opacity                   (VR-7)
//   D_w     = sum_i w_i (b_{i-1} + delta_i phi(x_i)),  phi(x) = 1/x - 1/(e^x - 1)
//                                                exact weighted depth                  (VR-8)
//
// Array indices start at 0, mathematical bin numbers at 1: edges[k] is b_k, while bin i is stored
// at index i - 1 (sigma[i - 1] is sigma_i, transmittance[i - 1] is T_i), so the last entry of
// transmittance, transmittance[N], is T_{N+1}, the light left for the background.
//
// Numerical choices (see SPEC.md, "Numerical contract"):
//   * alpha and A use -expm1(-x), which keeps full relative precision for thin bins and faint rays;
//     1 - exp(-x) loses about log10(1/x) of its ~16 significant digits (at x = 1e-12 the fifth is wrong).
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
    if (x < series_below) return 0.5 - x / 12.0 + (x * x * x) / 720.0;  // VR-8, series
    return 1.0 / x - 1.0 / std::expm1(x);  // VR-8; x = inf gives 0: the ray stops at the front edge
}

struct RayResult {
    Rgb color;                       // C, background included
    double opacity = 0.0;            // A: probability of stopping somewhere on [b_0, b_N)
    std::vector<double> alpha;       // alpha_1 .. alpha_N, size N
    std::vector<double> transmittance;  // T_1 .. T_{N+1}, size N + 1; the last is the residual for the background
    std::vector<double> weight;      // w_1 .. w_N, size N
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

    double optical_depth = 0.0;  // tau_1 = 0, VR-2
    for (std::size_t i = 0; i < n; ++i) {
        const double front = edges[i];  // the bin's front edge
        const double width = edges[i + 1] - front;
        const double thickness = sigma[i] * width;                       // VR-1
        const double transmittance = std::exp(-optical_depth);           // VR-3
        const double alpha = opacity_from_optical_thickness(thickness);  // VR-4
        const double w = transmittance * alpha;                          // VR-5

        out.alpha.push_back(alpha);
        out.transmittance.push_back(transmittance);
        out.weight.push_back(w);
        out.color += w * emission[i];                                    // VR-6, foreground
        out.depth_weighted_midpoint += w * (front + 0.5 * width);
        out.depth_weighted_exact += w * (front + width * stopping_fraction(thickness));  // VR-8
        optical_depth += thickness;
    }
    const double residual = std::exp(-optical_depth);
    out.transmittance.push_back(residual);
    out.color += residual * background;                                  // VR-6, background
    out.opacity = opacity_from_optical_thickness(optical_depth);         // VR-7
    if (out.opacity > 0.0) out.depth_conditional_exact = out.depth_weighted_exact / out.opacity;
    return out;
}

}  // namespace nrn::volume
`,T=`"""Generates the shared numerical fixtures for the volume-rendering specification (../SPEC.md).

The expected values are computed here, independently of the TypeScript, C++ and (later) Python
implementations, with Python's standard-library \`decimal\` at 60 significant digits. Each input is
first converted to the exact binary64 value an implementation will read, so the expected values are
the true results for those inputs, rounded once to the nearest double at the end.

Run with Python 3.9 or newer (standard library only), from any folder, for example:
    python3 -I fixtures/generate_fixtures.py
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
`,E=`{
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
`,D=`# nrn.volume-rendering.fixtures/1: generated by generate_fixtures.py; do not edit by hand.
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
`,O=`# Volume rendering with NumPy: batched RGB compositing

A vectorized reference for the emission–absorption model in \`../SPEC.md\`. It handles one ray or a
batch of \`R\` rays at once, with any bin edges: equal bins (the teaching convention) or unequal bins.

- \`volume_rendering.py\`: \`render_rays(edges, sigma, rgb, background)\`. Shapes are listed in the
  module docstring, and the specification's equations VR-1 to VR-8 are marked in the code.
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

- **Covered:** single and batched rays, RGB (any finite value; HDR above 1 is fine), unequal bins, opaque bins (\`np.inf\`), residual
  transmittance and the background, the weighted and conditional depths.
- **Not covered:** sample placement, NeRF's adjacent-sample spacing and last interval,
  hierarchical sampling, early termination, gradients and backward passes (this is the forward
  pass only; any later gradient work is a separate milestone) and GPU execution. This is educational reference code, not an optimized renderer.

## Verification record

| Date | Python | NumPy | Platform | Result |
|---|---|---|---|---|
| 2026-12-05 | 3.9.6 | 2.0.2 | macOS 26 arm64 | 10 tests pass (13 fixture cases, analytic, 200 random batches, contract), also with \`-W error\` |
| 2026-12-05 | | | | Mutation check: a naive \`1 - exp(-x)\` and a 1e-9 transmittance error are both caught |

| 2026-12-10 | 3.9.6 | 2.0.2 | macOS 26 arm64 | 10 tests pass with \`-W error\`, also from the extracted reproduction package |

No other Python, NumPy or platform versions (Linux, Windows) have been tested.
`,k=`numpy==2.0.2
`,A=`"""Tests for volume_rendering.py with the standard library's unittest (no pytest needed):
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
    test.assertTrue(close(out['color'], recomposed, 1e-12, 1e-15), 'C = sum w c + T_{N+1} c_bg')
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
`,j=`"""Emission-absorption volume rendering with NumPy: batched RGB compositing over bins.

Implements ../SPEC.md (version 1) for one ray or a batch of R rays at once, vectorized over rays
and bins. Bins are given by their edges, so equal bins (this course's teaching convention) and
unequal bins both work: the interval lengths are the consecutive edge differences. Sample placement,
NeRF's adjacent-sample convention, hierarchical sampling and gradients are deliberately not part of
this file: it computes the forward pass only.

Shapes (R rays, N bins; a single ray simply drops the leading R axis):
    edges       (R, N+1) or (N+1,)   bin edges b_0 < ... < b_N, shared by all rays if 1-D
    sigma       (R, N)               extinction per unit of t, >= 0 (np.inf = fully opaque bin)
    rgb         (R, N, 3)            emitted radiance per bin (any finite value, HDR allowed)
    background  (3,) or (R, 3)       radiance behind b_N
Bin i (i = 1..N) is [b_{i-1}, b_i) and sits at index i - 1 of the bin arrays; edges[k] is b_k.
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
    x = sigma * delta                                                  # VR-1 optical thickness
    zero = np.zeros(x.shape[:-1] + (1,))
    tau = np.concatenate([zero, np.cumsum(x, axis=-1)], axis=-1)       # VR-2 optical depth   (R, N+1)
    transmittance = np.exp(-tau)                                       # VR-3 T_1 .. T_{N+1}
    alpha = -np.expm1(-x)                                              # VR-4 stable 1 - e^-x
    weight = transmittance[..., :-1] * alpha                           # VR-5 w_i = T_i alpha_i
    foreground = np.einsum('...n,...nc->...c', weight, rgb)            # VR-6 sum_i w_i c_i  (R, 3)
    color = foreground + transmittance[..., -1:] * background          # VR-6 + T_{N+1} c_bg
    opacity = -np.expm1(-tau[..., -1])                                 # VR-7 A = 1 - e^-tau_{N+1}

    front = edges[..., :-1]
    depth_mid = np.sum(weight * (front + 0.5 * delta), axis=-1)
    depth_exact = np.sum(weight * (front + delta * stopping_fraction(x)), axis=-1)  # VR-8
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
        print(f'{i + 1:3d}  {out["alpha"][i]:.6f}  {out["transmittance"][i]:.6f}  {out["weight"][i]:.6f}')
    print(f'T_N+1 = {out["transmittance"][-1]:.6f}, A = {out["opacity"]:.6f}, C = {np.round(out["color"], 6)}')
`,M=`# Volume rendering along one ray: shared specification and verification contract

Version 1 (C3a, 2026-12-05; notation revised in C3a.2, 2026-12-09: bin edges $b_k$, bins numbered
from 1, equation identifiers VR-n. The computation, the fixtures and the tolerances are unchanged. E2-1a, 2026-12-10: the TypeScript
track adopted the summed-optical-depth contract below, and the wording of the interval convention,
the stopping position and the scope was made precise; the C++ and NumPy computations, the fixtures and
the tolerances are unchanged). Every implementation track (TypeScript, C++ and NumPy now; PyTorch in
a later milestone) implements this specification in its own idiom and is checked against the same
contract.
No language's code is the source of truth: the mathematics below is, and the fixtures are computed
from it independently.

## Model

Emission and absorption only, no scattering. A ray is split into $N \\ge 1$ bins by edges
$b_0 < b_1 < \\dots < b_N$, all finite. Bin $i$ ($i = 1, \\dots, N$) is $[b_{i-1}, b_i)$; it has
extinction (density) $\\sigma_i \\ge 0$ per unit of the ray parameter $t$, constant over the bin
($+\\infty$ allowed: a fully opaque bin), and emitted radiance $\\mathbf c_i$ (RGB, finite, any range;
high dynamic range is fine). Behind $b_N$ is a background $\\mathbf c_{\\mathrm{bg}}$. This is the
Volume rendering module's piecewise-constant model with its own bins as integration intervals, in
the module's notation: $b_k$ are bin edges, while $t_i$ there denotes a sample location inside bin
$i$, which this specification doesn't need.

**Equation identifiers.** Equations of this specification are numbered VR-1 to VR-8 ("VR" for
Volume rendering). Implementations mark the lines that compute them with these identifiers. A
paper's own equation numbers are always cited together with the paper (for example, "NeRF, Eq. 3"),
so the two never collide.

| ID | Quantity | Definition | Meaning |
|---|---|---|---|
| — | interval length | $\\delta_i = b_i - b_{i-1}$ | width of bin $i$, from consecutive edges |
| VR-1 | optical thickness | $x_i = \\sigma_i \\delta_i$ | dimensionless |
| VR-2 | optical depth | $\\tau_i = \\sum_{j<i} x_j$ | in front of bin $i$; $\\tau_1 = 0$ |
| VR-3 | transmittance | $T_i = e^{-\\tau_i}$, $i = 1, \\dots, N+1$ | probability of reaching bin $i$; $T_{N+1}$ is the residual |
| VR-4 | opacity | $\\alpha_i = 1 - e^{-x_i}$ | probability of stopping in bin $i$, given it was reached |
| VR-5 | weight | $w_i = T_i \\alpha_i$ | probability mass of stopping in bin $i$ |
| VR-6 | color | $\\mathbf C = \\sum_{i=1}^{N} w_i \\mathbf c_i + T_{N+1} \\mathbf c_{\\mathrm{bg}}$ | the background enters only through $T_{N+1}$ |
| VR-7 | accumulated opacity | $A = 1 - e^{-\\tau_{N+1}} = \\sum_i w_i$ | |
| VR-8 | weighted depth (exact) | $D_w = \\sum_i w_i (b_{i-1} + \\delta_i \\varphi(x_i))$, $\\varphi(x) = 1/x - 1/(e^x - 1)$ | exact for this model; $\\varphi(0) = 1/2$, $\\varphi(\\infty) = 0$ |
| — | weighted depth (midpoint) | $\\sum_i w_i (b_{i-1} + \\delta_i/2)$ | unnormalized moment, midpoint estimate |
| — | conditional depth | $D_c = D_w / A$ | defined only when $A > 0$ |

**Where the ray stops inside a bin (VR-8).** With constant $\\sigma_i > 0$, the stopping position
measured from the bin's front edge, $s = t - b_{i-1}$, has density proportional to
$\\sigma_i e^{-\\sigma_i s}$ on $[0, \\delta_i)$. Its expectation given that the ray stops in the bin is

$$\\mathbb E[s \\mid \\text{stop in bin } i] = \\frac{\\int_0^{\\delta_i} s\\,\\sigma_i e^{-\\sigma_i s}\\,ds}{\\int_0^{\\delta_i} \\sigma_i e^{-\\sigma_i s}\\,ds} = \\frac{1 - (1 + x_i)e^{-x_i}}{\\sigma_i\\,(1 - e^{-x_i})} = \\delta_i\\,\\varphi(x_i).$$

The denominator is $\\alpha_i$, so the conditional distribution integrates to 1. As $x_i \\to 0$ the
stop is uniform over the bin ($\\varphi \\to 1/2$); as $x_i \\to \\infty$ the expectation tends to the
mean free path $1/\\sigma_i$ ($\\varphi \\approx 1/x_i$), and to the front edge for an infinitely dense
bin. Weighting each bin's expectation by $w_i$ gives VR-8.

**Indices in code.** Mathematical bin numbers start at 1; arrays start at 0. \`edges[k]\` is $b_k$, and
bin $i$ is stored at index $i - 1$: \`sigma[i - 1]\` is $\\sigma_i$, \`alpha[i - 1]\` is $\\alpha_i$,
\`transmittance[i - 1]\` is $T_i$, so the last entry, \`transmittance[N]\`, is $T_{N+1}$.

## Inputs and outputs

- **Inputs:** \`edges\` (N+1), \`sigma\` (N), \`rgb\` (N×3), \`background\` (3).
- **Outputs:**
  - \`alpha\` (N), \`transmittance\` (N+1: $T_1 = 1, \\dots, T_{N+1}$), \`weight\` (N);
  - \`opacity\` (scalar), \`color\` (3);
  - \`depthWeightedMidpoint\`, \`depthWeightedExact\`, and \`depthConditionalExact\` (absent or null when $A = 0$).
- **Invalid input is rejected, never silently repaired:** wrong sizes, $N = 0$, non-finite or
  non-increasing edges, negative or NaN density, non-finite colors.
- Batched forms, for example \`(R, N)\` arrays in NumPy or flat \`[R, N]\` arrays in TypeScript, apply
  this per ray and must agree with it.

## Interval convention

The bins are the integration intervals: contiguous intervals $[b_{i-1}, b_i)$ that partition the
selected ray segment $[b_0, b_N)$ (in the module, $[t_n, t_f)$), each counted exactly once, and
nothing outside that segment. Their lengths are consecutive edge differences, and no formula here
needs them to be equal. Equal bins are the teaching convention (the module's worked examples and the
playground); unequal bins are equally valid and are covered by the fixtures. This is generic interval-based volume
rendering. NeRF's discretization (intervals between adjacent random samples, its treatment of the
last interval, and hierarchical sampling) is a different convention and isn't part of this
specification.

## Numerical contract

- Compute $\\alpha$ and $A$ as $-\\mathrm{expm1}(-x)$, or with an equivalent stable method. Using
  $1 - e^{-x}$ loses about $\\log_{10}(1/x)$ of the roughly 16 significant digits: at $x = 10^{-12}$ it
  gives $9.99978 \\times 10^{-13}$ instead of $9.99999999 \\times 10^{-13}$, wrong from the fifth significant digit.
- Use a series for $\\varphi$ below $x = 10^{-3}$: $\\varphi \\approx 1/2 - x/12 + x^3/720$.
- **Transmittance and opacity come from the summed optical depth** in all three tracks:
  $T_i = e^{-\\tau_i}$ and $A = -\\mathrm{expm1}(-\\tau_{N+1})$. This keeps $T_i$ one rounding from
  $e^{-\\tau_i}$ however many bins precede it, and $A$ at full relative precision for faint rays. A
  running product of $(1 - \\alpha_j)$ would also meet the fixture tolerance, but its rounding grows
  with $N$, and behind a bin whose $\\alpha$ rounds to exactly 1 it makes every later $T$ exactly 0
  where the true value is tiny but positive. (The TypeScript track used that product until E2-1a.)
  $T$ is exactly 0 only behind an infinitely dense bin or when $e^{-\\tau}$ underflows ($\\tau$ above
  about 745).
- Implementations use IEEE binary64 unless their track states otherwise. A later PyTorch float32
  track will declare its own tolerance.
- **Residual transmittance and the background:** $T_{N+1}$ is reported as the last entry of
  \`transmittance\`. The background contributes exactly $T_{N+1} \\mathbf c_{\\mathrm{bg}}$; the bins
  contribute nothing for it.
- **Agreement with the fixtures:** $|a - e| \\le \\mathrm{atol} + \\mathrm{rtol}\\,|e|$, with
  $\\mathrm{rtol} = 10^{-12}$ and $\\mathrm{atol} = 10^{-300}$.
  - **Why these values:**
    - $\\mathrm{rtol} = 10^{-12}$ leaves room for the few thousand roundings a 64-bin ray can
      accumulate in binary64 (unit roundoff about $1.1 \\times 10^{-16}$). The different summation
      orders between tracks (a sequential sum versus NumPy's \`cumsum\` and \`einsum\`) also fit.
    - The absolute term is tiny on purpose. Small quantities such as $\\alpha = 10^{-12}$ or
      $10^{-300}$ must still agree *relatively*, so a precision-losing formula fails instead of
      passing as "close to zero". The fixtures contain no subnormal values.
    - An expected value of exactly 0 (an empty bin, light behind an opaque bin) must be reproduced
      as 0, or within $10^{-300}$.
  - **What it does not promise:** this is an acceptance test on these inputs. It does not
    guarantee 12 correct digits for every possible input. A quantity formed by cancellation, or a
    much longer ray, could legitimately differ by more.
- **Tolerances for invariants and analytic checks:**
  - $\\sum_i w_i + T_{N+1} = 1$ within $10^{-12}$ absolute (a sum of quantities at most 1);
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
   - The exact conditional depth of a homogeneous slab is $b_0 + L\\,\\varphi(\\sigma L)$.
   - Scale invariance: stretching $t$ by $k$ and dividing $\\sigma$ by $k$ leaves $\\alpha$, $w$ and
     $\\mathbf C$ unchanged.
   - An empty ray gives exactly the background.
   - An infinitely dense bin gives exactly its own color, with depth at its front edge.
3. **Invariants** on every fixture and on seeded random rays:
   - $\\sum_i w_i + T_{N+1} = 1$, and $A = \\sum_i w_i$;
   - $0 \\le \\alpha_i \\le 1$, and $w_i \\ge 0$;
   - $T$ never increases;
   - $\\mathbf C$ equals its recomposition from the weights;
   - colors in $[0, 1]$ composite to a color in $[0, 1]$;
   - $D_c$ lies in $[b_0, b_N]$ when $A > 0$.

The research workflow's analytic reference (\`src/research/reference.ts\`) stays independent of all
of this by design and is not one of the tracks.

## Out of scope (version 1)

- Gradients, backward passes and optimization: this specification is the forward pass only.
- Sample placement (uniform or stratified), NeRF's adjacent-sample interval convention, early
  termination and hierarchical sampling.
- GPU code, complete ray marchers, acceleration structures and full renderers.

## Tested platforms

C++: Apple clang 21 on macOS arm64 (C++17, C++20, AddressSanitizer and UndefinedBehaviorSanitizer).
NumPy: Python 3.9.6 with NumPy 2.0.2 on macOS arm64. TypeScript: Node.js and the browsers the site
runs in. No other compiler, interpreter or platform has been tested.
`,te=`# Provenance and licensing

- **Authorship.** These files were written by Claude, an AI model made by Anthropic, under the
  direction of the Neural Rendering Navigator's author, from the published equations of the
  emission–absorption model (Max 1995) and the discrete sum of the NeRF paper (Mildenhall et al.
  2020), and from \`SPEC.md\`. No code was copied from a third-party repository, tutorial or library.
- **Review status.** Like the rest of the site's content, they are Draft: they have been tested as
  described in \`README.md\`, but not reviewed by an independent expert.
- **License.** They are shared for reading and running. No reuse license is granted.
- **Dependencies.** The C++ code uses only the standard library. The Python code imports NumPy
  (BSD-3-Clause), which is not included; \`python/requirements.txt\` only names the version. The
  fixture generator uses only the Python standard library. The TypeScript files have no
  dependencies.
`,ne=`# Volume rendering along one ray: reproduction package

Three independent implementations of the emission–absorption volume-rendering model, the language-
neutral specification they implement, and reference values computed independently at 60 digits.
Every command below runs inside this folder; nothing outside it is needed.

| Folder or file | What it is |
|---|---|
| \`SPEC.md\` | The model, the equations VR-1 to VR-8, the numerical contract and the verification contract |
| \`cpp/\` | Header-only C++17 reference, its tests, an example and a Makefile |
| \`python/\` | Batched NumPy reference and its tests |
| \`typescript/\` | The kernel the website runs, a fixture check and an example |
| \`fixtures/\` | The shared reference values (JSON and plain text) and the program that computes them |
| \`NOTICE.md\` | Provenance and licensing |

All three compute the **forward pass only**: no gradients, backward pass or optimization.

## Reproduce

C++ (a C++17 compiler and \`make\`):

\`\`\`bash
cd cpp
make test
make example
\`\`\`

NumPy (Python 3.9 or newer; NumPy is installed into a virtual environment in this folder):

\`\`\`bash
cd python
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m unittest -v test_volume_rendering
.venv/bin/python volume_rendering.py
\`\`\`

TypeScript (a Node.js that runs \`.ts\` files directly):

\`\`\`bash
cd typescript
node check_fixtures.ts
node example.ts
\`\`\`

Regenerate the reference values (Python standard library only), then compare them with the copies
shipped here; \`git diff --no-index\` or any file comparison works:

\`\`\`bash
cp -R fixtures fixtures-shipped
python3 -I fixtures/generate_fixtures.py
cmp fixtures/volume-rendering.v1.json fixtures-shipped/volume-rendering.v1.json
cmp fixtures/volume-rendering.v1.txt fixtures-shipped/volume-rendering.v1.txt
\`\`\`

The tests find the fixtures through relative paths (\`../fixtures/\`), so keep the folder structure.

## What has been tested

- **C++:** Apple clang 21 on macOS arm64, C++17 and C++20, also with warnings as errors and with
  AddressSanitizer and UndefinedBehaviorSanitizer (\`make check\`).
- **NumPy:** Python 3.9.6 with NumPy 2.0.2 on macOS arm64.
- **TypeScript:** Node.js 26.10 on macOS arm64, and the website's own test suite.
- **Fixtures:** regenerated byte-identical with Python 3.9.6.

No other compiler, interpreter or platform has been tested. Each folder's README has its own record.
`,N=`// Checks volumeRendering.ts against the shared fixtures (../fixtures/volume-rendering.v1.json), whose
// expected values were computed independently at 60 digits (../fixtures/generate_fixtures.py).
// Run from this folder with a Node.js that strips TypeScript types (tested with Node.js 26):
//   node check_fixtures.ts
import { readFileSync } from 'node:fs'
import { renderRays } from './volumeRendering.ts'

interface FixtureCase {
  id: string
  input: { edges: number[]; sigma: (number | 'inf')[]; rgb: number[][]; background: number[] }
  expected: {
    alpha: number[]
    transmittance: number[]
    weight: number[]
    opacity: number
    color: number[]
    depthWeightedMidpoint: number
    depthWeightedExact: number
    depthConditionalExact: number | null
  }
}

const fixtures = JSON.parse(readFileSync(new URL('../fixtures/volume-rendering.v1.json', import.meta.url), 'utf8')) as {
  tolerance: { rtol: number; atol: number }
  cases: FixtureCase[]
}
const { rtol, atol } = fixtures.tolerance
let checks = 0
let failures = 0
const close = (actual: number, expected: number | null, where: string) => {
  checks++
  const ok = expected === null ? Number.isNaN(actual) : Math.abs(actual - expected) <= atol + rtol * Math.abs(expected)
  if (!ok) {
    failures++
    console.log(\`FAIL \${where}: \${actual} vs \${expected}\`)
  }
}
for (const fixture of fixtures.cases) {
  const { edges, rgb, background } = fixture.input
  const sigma = fixture.input.sigma.map((s) => (s === 'inf' ? Infinity : s))
  const N = sigma.length
  const out = renderRays({ rays: 1, bins: N, edges, sigma, rgb: rgb.flat(), background })
  const e = fixture.expected
  e.alpha.forEach((v, i) => close(out.alpha[i], v, \`\${fixture.id} alpha[\${i}]\`))
  e.transmittance.forEach((v, i) => close(out.transmittance[i], v, \`\${fixture.id} transmittance[\${i}]\`))
  e.weight.forEach((v, i) => close(out.weight[i], v, \`\${fixture.id} weight[\${i}]\`))
  close(out.opacity[0], e.opacity, \`\${fixture.id} opacity\`)
  e.color.forEach((v, c) => close(out.color[c], v, \`\${fixture.id} color[\${c}]\`))
  close(out.depthWeightedMidpoint[0], e.depthWeightedMidpoint, \`\${fixture.id} depthWeightedMidpoint\`)
  close(out.depthWeightedExact[0], e.depthWeightedExact, \`\${fixture.id} depthWeightedExact\`)
  close(out.depthConditionalExact[0], e.depthConditionalExact, \`\${fixture.id} depthConditionalExact\`)
}
console.log(\`fixtures: \${fixtures.cases.length} cases; \${checks} checks, \${failures} failed\`)
process.exitCode = failures === 0 ? 0 : 1
`,P=`// Prints ray A of the Volume rendering module's worked example, bin by bin.
// Run from this folder with a Node.js that strips TypeScript types (tested with Node.js 26):
//   node example.ts
import { renderBins } from './volumeRendering.ts'

const ray = renderBins([2, 3, 4, 5], [0.5, 1, 2], [1, 0.5, 0.2], 0)
console.log('bin  alpha     T_i       w_i')
ray.alphas.forEach((alpha, i) => {
  console.log(\`\${String(i + 1).padStart(3)}  \${alpha.toFixed(6)}  \${ray.transmittances[i].toFixed(6)}  \${ray.weights[i].toFixed(6)}\`)
})
console.log(\`T_N+1 = \${ray.residualTransmittance.toFixed(6)}, A = \${ray.accumulatedOpacity.toFixed(6)}, C = \${ray.color.toFixed(6)}\`)
`,F="# Volume rendering in TypeScript\n\n`volumeRendering.ts` is the kernel the website runs: the module's worked examples, the playground's\nCPU check and the research workflow all call it. It implements `../SPEC.md` with the same numerical\ncontract as the C++ and NumPy references (transmittance from the summed optical depth, `expm1` for\nopacity). It computes the forward pass only.\n\n- `renderBins(edges, densities, colors, background)`: one ray, one color channel.\n- `renderRays({ rays, bins, edges, sigma, rgb, background })`: `R` rays of `N` RGB bins, as flat\n  row-major arrays (shapes are documented in the file).\n- `check_fixtures.ts`: checks `renderRays` against the shared fixtures.\n- `example.ts`: prints ray A of the module's worked example.\n\n## Run it\n\nThese files are plain TypeScript with no dependencies. From this folder, with a Node.js version that\nruns `.ts` files directly by stripping their types (tested with Node.js 26.10 on macOS arm64):\n\n```bash\nnode check_fixtures.ts\nnode example.ts\n```\n\nOn an older Node.js, compile the three files with `tsc` first, or run the website's test suite. In\nthe website's repository the same kernel is also covered by Vitest (fixtures, analytic results,\ninvariants and floating-point edge cases).\n",I=`// Volume rendering along rays, in TypeScript. This is the file the Implementation view shows, and
// the code the site runs: the module's worked examples, the playground's CPU check and the research
// workflow all call renderBins, and renderRays reuses the same per-ray core for batches.
//
// A ray is split into N bins by edges b_0 < … < b_N (equal or unequal widths); bin i (i = 1 … N) is
// [b_(i−1), b_i), with a constant density σ_i ≥ 0 (per unit of t; Infinity = fully opaque) and emitted
// color c_i. Arrays are 0-based: edges[k] = b_k, and bin i is at index i − 1. "VR-n" refers to the
// shared specification's equations: SPEC.md in the implementation folder (../SPEC.md in the
// reproduction package).
//
// Numerical contract (the same as the C++ and NumPy references, SPEC.md "Numerical contract"):
// transmittance comes from the summed optical depth, T_i = exp(−τ_i), not from a running product of
// (1 − α); α and the accumulated opacity use −expm1, so A = −expm1(−τ_(N+1)) keeps full relative
// precision for faint rays. Forward pass only: no gradients are computed here.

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
  /** T_i: light reaching bin i (T_1 = 1). */
  transmittances: number[]
  /** w_i = T_i α_i: the probability of stopping in bin i. */
  weights: number[]
  /** T_{N+1}: light left after the last bin, the background's share. */
  residualTransmittance: number
  /** τ_{N+1} = Σ x_i: the optical depth of the whole ray segment. */
  opticalDepth: number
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
  let opticalDepth = 0 // VR-2: τ_1 = 0, so T_1 = 1
  let weightedDepthMidpoint = 0
  let weightedDepthExact = 0
  densities.forEach((density, i) => {
    if (!(density >= 0)) throw new Error('density must be ≥ 0')
    const width = edges[i + 1] - edges[i] // interval length δ_i
    const thickness = density * width // VR-1: x_i = σ_i δ_i
    const transmittance = Math.exp(-opticalDepth) // VR-3: T_i = e^(−τ_i)
    const alpha = -Math.expm1(-thickness) // VR-4: α_i = 1 − e^(−x_i), stable for thin bins
    const weight = transmittance * alpha // VR-5: w_i = T_i α_i
    alphas.push(alpha)
    transmittances.push(transmittance)
    weights.push(weight)
    weightedDepthMidpoint += weight * (edges[i] + width / 2)
    weightedDepthExact += weight * (edges[i] + width * stoppingFraction(thickness)) // VR-8
    opticalDepth += thickness // VR-2: τ_(i+1) = τ_i + x_i
  })
  const residualTransmittance = Math.exp(-opticalDepth) // VR-3: T_(N+1)
  return { alphas, transmittances, weights, residualTransmittance, opticalDepth, weightedDepthMidpoint, weightedDepthExact }
}

export interface BinnedRay {
  alphas: number[]
  /** T_i: light reaching bin i (T_1 = 1). */
  transmittances: number[]
  /** w_i = T_i α_i: the probability of stopping in bin i. */
  weights: number[]
  /** A = 1 − T_{N+1} = Σ w_i, computed as −expm1(−τ_{N+1}). */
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
    foregroundColor += weight * colors[i] // VR-6, the bins' part: Σ w_i c_i
  })
  const accumulatedOpacity = -Math.expm1(-trace.opticalDepth) // VR-7: A = 1 − e^(−τ_(N+1))
  return {
    alphas: trace.alphas,
    transmittances: trace.transmittances,
    weights: trace.weights,
    accumulatedOpacity,
    residualTransmittance: trace.residualTransmittance,
    foregroundColor,
    color: foregroundColor + trace.residualTransmittance * background, // VR-6: + T_{N+1} c_bg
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
  /** [R, N+1]: T_1 … T_{N+1} for each ray. */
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
    const opacity = -Math.expm1(-trace.opticalDepth) // VR-7
    out.opacity[r] = opacity
    const background = batch.background.length === 3 ? 0 : r * 3
    for (let c = 0; c < 3; c++) {
      let foreground = 0
      trace.weights.forEach((weight, i) => {
        foreground += weight * batch.rgb[(r * N + i) * 3 + c] // VR-6, per channel
      })
      out.color[r * 3 + c] = foreground + trace.residualTransmittance * batch.background[background + c]
    }
    out.depthWeightedMidpoint[r] = trace.weightedDepthMidpoint
    out.depthWeightedExact[r] = trace.weightedDepthExact
    out.depthConditionalExact[r] = opacity > 0 ? trace.weightedDepthExact / opacity : NaN
  }
  return out
}
`,L=[{n:1,tex:`x_i = \\sigma_i\\,\\delta_i,\\quad \\delta_i = b_i - b_{i-1}`},{n:2,tex:`\\tau_i = \\textstyle\\sum_{j<i} x_j`},{n:3,tex:`T_i = e^{-\\tau_i}`},{n:4,tex:`\\alpha_i = 1 - e^{-x_i}`},{n:5,tex:`w_i = T_i\\,\\alpha_i`},{n:6,tex:`\\mathbf C = \\textstyle\\sum_{i=1}^{N} w_i\\,\\mathbf c_i + T_{N+1}\\,\\mathbf c_{\\mathrm{bg}}`},{n:7,tex:`A = 1 - e^{-\\tau_{N+1}} = \\textstyle\\sum_i w_i`},{n:8,tex:`D_w = \\textstyle\\sum_i w_i\\,\\big(b_{i-1} + \\delta_i\\,\\varphi(x_i)\\big),\\quad \\varphi(x) = \\frac{1}{x} - \\frac{1}{e^{x} - 1}`}],R=e=>`VR-${e}`,z=[{id:`ray-a`,edges:[2,3,4,5],sigma:[.5,1,2],rgb:[[1,1,1],[.5,.5,.5],[.2,.2,.2]],background:[0,0,0]},{id:`ray-b`,edges:[2,3,4,5],sigma:[0,.2,.4],rgb:[[1,1,1],[.5,.5,.5],[.2,.2,.2]],background:[0,0,0]},{id:`opaque`,edges:[2,3,4,5],sigma:[1/0,1,1],rgb:[[.9,.5,.2],[.2,.6,1],[1,1,1]],background:[.1,.2,.4]},{id:`unequal`,edges:[.5,.75,1.5,4],sigma:[3,.4,1.2],rgb:[[.9,.1,.2],[.2,.8,.3],[.1,.3,.95]],background:[.05,.05,.1]}],B=[{id:`typescript`,language:`typescript`,shown:{path:`typescript/volumeRendering.ts`,source:I},files:[{path:`typescript/volumeRendering.ts`,source:I},{path:`typescript/check_fixtures.ts`,source:N},{path:`typescript/example.ts`,source:P},{path:`typescript/README.md`,source:F}],commands:[`cd typescript`,`node check_fixtures.ts`,`node example.ts`]},{id:`cpp`,language:`cpp`,shown:{path:`cpp/volume_rendering.hpp`,source:w},files:[{path:`cpp/volume_rendering.hpp`,source:w},{path:`cpp/test_volume_rendering.cpp`,source:C},{path:`cpp/example.cpp`,source:b},{path:`cpp/Makefile`,source:x},{path:`cpp/README.md`,source:S}],commands:[`cd cpp`,`make test`,`make example`]},{id:`numpy`,language:`python`,shown:{path:`python/volume_rendering.py`,source:j},files:[{path:`python/volume_rendering.py`,source:j},{path:`python/test_volume_rendering.py`,source:A},{path:`python/requirements.txt`,source:k},{path:`python/README.md`,source:O}],commands:[`cd python`,`python3 -m venv .venv`,`.venv/bin/python -m pip install -r requirements.txt`,`.venv/bin/python -m unittest -v test_volume_rendering`]}],re=[{path:`SPEC.md`,source:M},{path:`fixtures/volume-rendering.v1.json`,source:E},{path:`fixtures/volume-rendering.v1.txt`,source:D},{path:`fixtures/generate_fixtures.py`,source:T}],ie={"implementations/volume-rendering/README.md":ne,"implementations/volume-rendering/NOTICE.md":te,"implementations/volume-rendering/SPEC.md":M,"implementations/volume-rendering/cpp/Makefile":x,"implementations/volume-rendering/cpp/README.md":S,"implementations/volume-rendering/cpp/example.cpp":b,"implementations/volume-rendering/cpp/test_volume_rendering.cpp":C,"implementations/volume-rendering/cpp/volume_rendering.hpp":w,"implementations/volume-rendering/fixtures/generate_fixtures.py":T,"implementations/volume-rendering/fixtures/volume-rendering.v1.json":E,"implementations/volume-rendering/fixtures/volume-rendering.v1.txt":D,"implementations/volume-rendering/python/README.md":O,"implementations/volume-rendering/python/requirements.txt":k,"implementations/volume-rendering/python/test_volume_rendering.py":A,"implementations/volume-rendering/python/volume_rendering.py":j,"implementations/volume-rendering/typescript/README.md":F,"implementations/volume-rendering/typescript/check_fixtures.ts":N,"implementations/volume-rendering/typescript/example.ts":P,"src/math/volumeRendering.ts":I};function V(e){return e.split(`/`).join(`-`)}var H={typescript:`//`,cpp:`//`,python:`#`};function U(e,t){let n=new Map;for(let[r,i]of Object.entries(W(e,t)))for(let e of i)n.set(e,[...n.get(e)??[],Number(r)]);return new Map([...n].map(([e,t])=>[e,t.sort((e,t)=>e-t).map(e=>R(e)).join(` `)]))}function W(e,t){let n=Object.fromEntries(L.map(({n:e})=>[e,[]])),r=RegExp(`\\bVR-(\\d+)(?:\\s*[–-]\\s*(\\d+))?`,`g`);return e.split(`
`).forEach((e,i)=>{let a=e.indexOf(H[t]);if(!(a<0||e.slice(0,a).trim()===``))for(let t of e.slice(a).matchAll(r)){let e=Number(t[1]),r=t[2]?Number(t[2]):e;for(let t=e;t<=r;t++)t in n&&n[t].push(i+1)}}),n}var G={path:`cpp/volume_rendering.hpp`,source:w},K=[{id:`objective`,code:[{anchor:`// Composites one ray front to back.`,after:4},{anchor:`struct RayResult {`,after:9}],moduleSteps:[]},{id:`bins`,code:[{anchor:`const double front = edges[i];`,before:1,after:2}],moduleSteps:[`widths`],values:`widths`},{id:`opacity`,code:[{anchor:`inline double opacity_from_optical_thickness`,before:1},{anchor:`const double alpha = opacity_from_optical_thickness(thickness);`}],moduleSteps:[`alpha`],values:`opacity`},{id:`transmittance`,code:[{anchor:`double optical_depth = 0.0;`},{anchor:`const double transmittance = std::exp(-optical_depth);`},{anchor:`optical_depth += thickness;`}],moduleSteps:[`transmittance`],values:`transmittance`},{id:`weights`,code:[{anchor:`const double w = transmittance * alpha;`},{anchor:`out.color += w * emission[i];`}],moduleSteps:[`accumulate`,`stopEarly`,`bound`],values:`weights`},{id:`background`,code:[{anchor:`const double residual = std::exp(-optical_depth);`,after:2}],moduleSteps:[`background`],values:`background`},{id:`pixel`,code:[{anchor:`inline double stopping_fraction(double x) {`,before:2,after:4},{anchor:`out.depth_weighted_midpoint +=`,after:1},{anchor:`out.opacity = opacity_from_optical_thickness(optical_depth);`,after:1}],moduleSteps:[`opacityDepth`],values:`table`},{id:`renderers`,code:[],moduleSteps:[]}];function q(e,t=G.source){let n=t.replace(/\n$/,``).split(`
`),r=n.flatMap((t,n)=>t.includes(e.anchor)?[n]:[]);if(r.length!==1)throw Error(`walkthrough anchor "${e.anchor}" matches ${r.length} lines`);let i=r[0]-(e.before??0),a=r[0]+(e.after??0);if(i<0||a>=n.length)throw Error(`walkthrough region "${e.anchor}" runs past the file`);return n.slice(i,a+1).map((e,t)=>({n:i+t+1,text:e}))}function J(e,t=G.source){return e.code.map(e=>q(e,t)).sort((e,t)=>e[0].n-t[0].n)}function ae(e,t=G.source){let n=new Set(e.map(e=>e.n)),r=W(t,`cpp`);return Object.keys(r).map(Number).filter(e=>r[e].some(e=>n.has(e)))}var oe=[{id:`nerf`,href:`https://github.com/bmild/nerf/blob/14c55567a6d0fbd75d3fd12b0411f98160ba3237/run_nerf.py#L93-L162`,language:`Python · TensorFlow`},{id:`nerfstudio`,href:`https://github.com/nerfstudio-project/nerfstudio/blob/50e0e3c70c775e89333256213363badbf074f29d/nerfstudio/cameras/rays.py#L129-L154`,language:`Python · PyTorch`},{id:`gaussian`,href:`https://github.com/graphdeco-inria/diff-gaussian-rasterization/blob/59f5f77e3ddbac3ed9db93ec2cfe99ed6c5d121d/cuda_rasterizer/forward.cu#L340-L360`,language:`CUDA`},{id:`pbrt`,href:`https://pbr-book.org/4ed/Volume_Scattering/Transmittance`,language:`C++ · book`},{id:`shader`,href:`#/item/volume-rendering?view=visual`,language:`GLSL`}],Y=t(),X=e=>`rgb(${e.map(e=>Math.round(Math.min(1,Math.max(0,e))*255)).join(`, `)})`,Z=e=>Array.from(e,e=>d(e)).join(`, `);function Q({text:e}){return(0,Y.jsx)(Y.Fragment,{children:e.split(/(`[^`]+`)/).map((e,t)=>e.startsWith("`")&&e.endsWith("`")?(0,Y.jsx)(`code`,{children:e.slice(1,-1)},t):(0,Y.jsx)(r,{text:e},t))})}function se({renderMethodStep:e}){let{locale:t}=n(),r=u[t],[i,a]=(0,l.useState)(`ray-a`),o=z.find(e=>e.id===i),[c,d]=(0,l.useState)(()=>o.sigma.map(String)),p=c.map(f),m={preset:o,fields:c,densities:p,result:p.every(e=>e!==null)?s({rays:1,bins:o.sigma.length,edges:o.edges,sigma:p,rgb:o.rgb.flat(),background:o.background}):null},h=e=>{a(e.id),d(e.sigma.map(e=>e===1/0?`Infinity`:String(e)))};return(0,Y.jsxs)(`div`,{className:`walkthrough`,"data-walkthrough":`volume-rendering`,children:[(0,Y.jsx)(`h2`,{children:r.heading}),K.map((t,n)=>(0,Y.jsx)(ce,{step:t,number:n+1,text:r,ray:m,renderMethodStep:e,children:t.id===`bins`&&(0,Y.jsx)(ue,{text:r,ray:m,presetId:i,onChoose:h,onEdit:d})},t.id)),(0,Y.jsx)(_e,{text:r})]})}function ce({step:e,number:t,text:n,ray:a,renderMethodStep:o,children:s}){let c=n.steps[e.id],u=a.result?p(a.result.alpha):null;return(0,Y.jsxs)(`section`,{className:`walkthrough-step`,"data-step":e.id,"aria-labelledby":`walkthrough-${e.id}`,children:[(0,Y.jsxs)(`h3`,{id:`walkthrough-${e.id}`,children:[(0,Y.jsx)(`span`,{className:`walkthrough-number`,children:t}),` `,c.heading]}),c.lead&&(0,Y.jsx)(`p`,{children:(0,Y.jsx)(Q,{text:c.lead})}),e.id===`objective`&&(0,Y.jsx)(`p`,{children:(0,Y.jsxs)(`a`,{href:`${i(`volume-rendering`)}?view=math`,children:[n.mathLink,` →`]})}),e.moduleSteps.length>0&&(0,Y.jsx)(`div`,{className:`walkthrough-method`,children:e.moduleSteps.map(e=>(0,Y.jsx)(l.Fragment,{children:o(e)},e))}),e.code.length>0&&(0,Y.jsx)(le,{step:e,text:n}),c.notes.map(e=>(0,Y.jsx)(`p`,{children:(0,Y.jsx)(Q,{text:e})},e)),s,e.values&&a.result&&(0,Y.jsx)(de,{kind:e.values,text:n,ray:a}),e.id===`transmittance`&&u!==null&&(0,Y.jsx)(`p`,{className:`implementation-blocked`,"data-blocked":u,children:(0,Y.jsx)(r,{text:n.table.blocked(u)})}),e.id===`renderers`&&(0,Y.jsx)(pe,{text:n}),c.task&&(0,Y.jsxs)(`div`,{className:`walkthrough-task`,children:[(0,Y.jsx)(`p`,{children:(0,Y.jsx)(Q,{text:c.task.question})}),(0,Y.jsxs)(`details`,{children:[(0,Y.jsx)(`summary`,{children:n.lookFor}),(0,Y.jsx)(`p`,{children:(0,Y.jsx)(Q,{text:c.task.lookFor})})]})]})]})}function le({step:e,text:t}){let n=J(e),r=ae(n.flat()),i=U(G.source,`cpp`);return(0,Y.jsxs)(`figure`,{className:`walkthrough-code`,"data-code-step":e.id,children:[(0,Y.jsx)(`figcaption`,{className:`muted`,children:(0,Y.jsx)(`code`,{children:t.snippet.file})}),(0,Y.jsx)(`pre`,{className:`code-block`,tabIndex:0,"aria-label":t.snippet.file,children:(0,Y.jsx)(`code`,{children:n.map((e,n)=>(0,Y.jsxs)(l.Fragment,{children:[n>0&&(0,Y.jsxs)(`span`,{className:`code-line code-gap`,"aria-hidden":`true`,children:[(0,Y.jsxs)(`span`,{className:`code-margin`,children:[(0,Y.jsx)(`span`,{className:`code-gutter`}),(0,Y.jsx)(`span`,{className:`code-eq-tag`})]}),t.snippet.gap,`
`]}),e.map(e=>(0,Y.jsxs)(`span`,{className:`code-line`,"data-line":e.n,children:[(0,Y.jsxs)(`span`,{className:`code-margin`,"aria-hidden":`true`,children:[(0,Y.jsx)(`span`,{className:`code-gutter`,children:e.n}),(0,Y.jsx)(`span`,{className:`code-eq-tag`,children:i.get(e.n)??``})]}),c(e.text,`cpp`).map((e,t)=>(0,Y.jsx)(`span`,{className:`code-${e.kind}`,children:e.text},t)),`
`]},e.n))]},n))})}),r.length>0&&(0,Y.jsxs)(`p`,{className:`walkthrough-equations`,"data-equations":r.join(` `),children:[(0,Y.jsx)(`span`,{className:`muted`,children:t.snippet.equations}),` `,r.map(e=>(0,Y.jsxs)(`span`,{className:`walkthrough-equation`,children:[(0,Y.jsx)(`span`,{className:`muted`,children:R(e)}),` `,(0,Y.jsx)(o,{tex:L.find(t=>t.n===e).tex})]},e))]})]})}function ue({text:e,ray:t,presetId:n,onChoose:r,onEdit:i}){let a=e.ray;return(0,Y.jsxs)(`div`,{className:`walkthrough-ray`,role:`group`,"aria-label":a.label,children:[(0,Y.jsx)(`div`,{className:`perspective-options implementation-presets`,role:`group`,"aria-label":a.label,children:z.map(e=>(0,Y.jsx)(`button`,{type:`button`,className:`perspective-option${e.id===n?` perspective-selected`:``}`,"aria-pressed":e.id===n,"data-preset":e.id,onClick:()=>r(e),children:a.presets[e.id]},e.id))}),(0,Y.jsxs)(`fieldset`,{className:`implementation-densities`,children:[(0,Y.jsx)(`legend`,{children:a.densitiesLabel}),t.fields.map((e,n)=>(0,Y.jsxs)(`label`,{children:[(0,Y.jsxs)(`span`,{className:`muted`,children:[`σ`,n+1]}),(0,Y.jsx)(`input`,{type:`text`,inputMode:`decimal`,value:e,"aria-label":a.densityLabel(n+1),"aria-invalid":t.densities[n]===null,onChange:e=>i(t.fields.map((t,r)=>r===n?e.target.value:t))})]},n)),(0,Y.jsx)(`p`,{className:`muted implementation-hint`,children:a.infinityHint}),t.result===null&&(0,Y.jsx)(`p`,{className:`implementation-error`,role:`alert`,children:a.invalidDensity})]})]})}function de({kind:e,text:t,ray:n}){let i=t.values,a=n.result,o=n.preset.sigma.length,s=Array.from({length:o},(e,t)=>n.preset.edges[t+1]-n.preset.edges[t]),c={widths:[[i.widths,Z(s)]],opacity:[[i.thickness,Z(s.map((e,t)=>e*n.densities[t]))],[i.alpha,Z(a.alpha)]],transmittance:[[i.transmittance,Z(a.transmittance.subarray(0,o))]],weights:[[i.weights,Z(a.weight)]],background:[[i.background,d(a.transmittance[o])]]};return e===`table`?(0,Y.jsx)(fe,{text:t,ray:n}):(0,Y.jsxs)(`dl`,{className:`walkthrough-values`,"data-values":e,children:[(0,Y.jsxs)(`div`,{className:`walkthrough-values-heading`,children:[(0,Y.jsx)(`dt`,{children:i.heading}),(0,Y.jsx)(`dd`,{children:t.ray.presets[n.preset.id]})]}),c[e].map(([e,t])=>(0,Y.jsxs)(`div`,{children:[(0,Y.jsx)(`dt`,{children:(0,Y.jsx)(r,{text:e})}),(0,Y.jsx)(`dd`,{children:(0,Y.jsx)(`code`,{children:t})})]},e))]})}function fe({text:e,ray:t}){let n=e.table,i=t.result,{preset:a}=t,s=a.sigma.length;return(0,Y.jsxs)(Y.Fragment,{children:[(0,Y.jsx)(`div`,{className:`table-scroll`,tabIndex:0,children:(0,Y.jsxs)(`table`,{className:`numbers-table implementation-steps`,"data-ray":a.id,children:[(0,Y.jsxs)(`caption`,{className:`walkthrough-table-caption`,children:[e.values.heading,`: `,e.ray.presets[a.id]]}),(0,Y.jsx)(`thead`,{children:(0,Y.jsx)(`tr`,{children:[`bin`,`length`,`density`,`thickness`,`opacity`,`transmittance`,`weight`,`contribution`].map(e=>(0,Y.jsx)(`th`,{scope:`col`,children:(0,Y.jsx)(r,{text:n.columns[e]})},e))})}),(0,Y.jsx)(`tbody`,{children:Array.from({length:s},(e,n)=>{let r=a.edges[n+1]-a.edges[n],o=t.densities[n],s=i.weight[n],c=a.rgb[n].map(e=>s*e);return(0,Y.jsxs)(`tr`,{children:[(0,Y.jsxs)(`th`,{scope:`row`,children:[n+1,(0,Y.jsx)(`br`,{}),(0,Y.jsxs)(`span`,{className:`muted`,children:[`[`,d(a.edges[n]),`, `,d(a.edges[n+1]),`)`]})]}),(0,Y.jsx)(`td`,{children:d(r)}),(0,Y.jsx)(`td`,{children:d(o)}),(0,Y.jsx)(`td`,{children:d(o*r)}),(0,Y.jsx)(`td`,{children:d(i.alpha[n])}),(0,Y.jsx)(`td`,{children:d(i.transmittance[n])}),(0,Y.jsx)(`td`,{children:d(s)}),(0,Y.jsxs)(`td`,{className:`implementation-contribution`,children:[(0,Y.jsx)(`span`,{className:`implementation-swatch`,style:{background:X(c)},"aria-hidden":`true`}),c.map(e=>d(e,4)).join(`, `)]})]},n)})})]})}),(0,Y.jsxs)(`dl`,{className:`implementation-summary`,"data-summary":a.id,children:[(0,Y.jsxs)(`div`,{children:[(0,Y.jsx)(`dt`,{children:(0,Y.jsx)(r,{text:n.background})}),(0,Y.jsxs)(`dd`,{children:[(0,Y.jsx)(o,{tex:`T_{N+1} = ${d(i.transmittance[s])}`}),` · (`,a.background.map(e=>d(i.transmittance[s]*e)).join(`, `),`)`]})]}),(0,Y.jsxs)(`div`,{children:[(0,Y.jsx)(`dt`,{children:(0,Y.jsx)(r,{text:n.total})}),(0,Y.jsxs)(`dd`,{"data-total":!0,children:[(0,Y.jsx)(`span`,{className:`implementation-swatch implementation-swatch-large`,style:{background:X(Array.from(i.color))},role:`img`,"aria-label":n.swatch}),` (`,Z(i.color),`)`]})]}),(0,Y.jsxs)(`div`,{children:[(0,Y.jsx)(`dt`,{children:(0,Y.jsx)(r,{text:n.opacity})}),(0,Y.jsx)(`dd`,{children:d(i.opacity[0])})]})]}),(0,Y.jsx)(`p`,{className:`muted`,children:n.sumCheck(d(Array.from(i.weight).reduce((e,t)=>e+t,0)+i.transmittance[s]))})]})}function pe({text:e}){return(0,Y.jsx)(`ul`,{className:`walkthrough-references`,children:oe.map(t=>{let n=e.references.items[t.id],r=t.href.startsWith(`https://`);return(0,Y.jsxs)(`li`,{"data-reference":t.id,children:[(0,Y.jsxs)(`a`,{href:t.href,...r?{target:`_blank`,rel:`noopener noreferrer`}:{},children:[n.title,r?` ↗`:``]}),` `,(0,Y.jsxs)(`span`,{className:`muted`,children:[`· `,t.language]}),(0,Y.jsx)(`p`,{children:(0,Y.jsx)(Q,{text:n.lookFor})})]},t.id)})})}function me({file:e,language:t}){let n=e.source.replace(/\n$/,``).split(`
`),r=new Set(Object.values(W(e.source,t)).flat()),i=U(e.source,t);return(0,Y.jsx)(`pre`,{className:`code-block`,tabIndex:0,"aria-label":e.path,children:(0,Y.jsx)(`code`,{children:n.map((e,n)=>(0,Y.jsxs)(`span`,{className:`code-line${r.has(n+1)?` code-line-marked`:``}`,children:[(0,Y.jsxs)(`span`,{className:`code-margin`,"aria-hidden":`true`,children:[(0,Y.jsx)(`span`,{className:`code-gutter`,children:n+1}),i.size>0&&(0,Y.jsx)(`span`,{className:`code-eq-tag`,children:i.get(n+1)??``})]}),c(e,t).map((e,t)=>(0,Y.jsx)(`span`,{className:`code-${e.kind}`,children:e.text},t)),`
`]},n))})})}function he(e){let t=URL.createObjectURL(new Blob([e.source],{type:`text/plain;charset=utf-8`})),n=document.createElement(`a`);n.href=t,n.download=V(e.path),n.click(),setTimeout(()=>URL.revokeObjectURL(t),0)}function ge(){let e=URL.createObjectURL(new Blob([y(ie)],{type:`application/zip`})),t=document.createElement(`a`);t.href=e,t.download=h,t.click(),setTimeout(()=>URL.revokeObjectURL(e),0)}function $({files:e,text:t}){return(0,Y.jsx)(`ul`,{className:`implementation-download-group`,"aria-label":t.source.downloadsLabel,children:e.map(e=>(0,Y.jsx)(`li`,{children:(0,Y.jsx)(`button`,{type:`button`,className:`button button-secondary`,"aria-label":t.source.download(e.path),"data-download":e.path,onClick:()=>he(e),children:e.path})},e.path))})}function _e({text:e}){let t=e.source,[n,r]=(0,l.useState)(null),[i,a]=(0,l.useState)(!1),o=async e=>{try{await navigator.clipboard.writeText(e.source),r(e.path),a(!1)}catch{a(!0)}},s=(r,i)=>{let a=r.shown.source.replace(/\n$/,``).split(`
`).length;return(0,Y.jsxs)(`div`,{className:`walkthrough-source`,"data-track-panel":r.id,children:[(0,Y.jsx)(`p`,{children:(0,Y.jsx)(Q,{text:i})}),r.commands.length>0&&(0,Y.jsxs)(Y.Fragment,{children:[(0,Y.jsx)(`h4`,{children:t.run}),(0,Y.jsx)(`pre`,{className:`code-block implementation-commands`,tabIndex:0,children:(0,Y.jsx)(`code`,{children:r.commands.join(`
`)})})]}),(0,Y.jsxs)(`details`,{className:`code-notes implementation-code`,children:[(0,Y.jsx)(`summary`,{children:t.showCode(r.shown.path,a)}),(0,Y.jsxs)(`div`,{className:`code-toolbar`,children:[(0,Y.jsx)(`code`,{className:`code-file`,children:r.shown.path}),(0,Y.jsx)(`button`,{type:`button`,className:`button button-secondary code-copy`,onClick:()=>o(r.shown),children:n===r.shown.path?t.copied:t.copy})]}),(0,Y.jsx)(me,{file:r.shown,language:r.language})]}),(0,Y.jsx)($,{files:r.files,text:e})]},r.id)},c=B.find(e=>e.id===`cpp`);return(0,Y.jsxs)(`section`,{className:`walkthrough-supplement`,"aria-labelledby":`walkthrough-source`,children:[(0,Y.jsx)(`h3`,{id:`walkthrough-source`,children:t.heading}),(0,Y.jsxs)(`div`,{className:`walkthrough-source implementation-package`,"data-track-panel":`package`,children:[(0,Y.jsx)(`h4`,{children:t.packageHeading}),(0,Y.jsx)(`p`,{children:t.packageText}),(0,Y.jsx)(`button`,{type:`button`,className:`button button-primary`,"data-download-package":h,onClick:ge,children:t.packageButton})]}),(0,Y.jsx)(`h4`,{children:t.filesHeading}),s(c,t.cpp),B.filter(e=>e.id!==`cpp`).map(e=>s(e,t.others[e.id])),(0,Y.jsxs)(`div`,{className:`walkthrough-source`,"data-track-panel":`shared`,children:[(0,Y.jsx)(`p`,{children:t.shared}),(0,Y.jsx)($,{files:re,text:e})]}),(0,Y.jsx)(`p`,{className:`muted`,"aria-live":`polite`,children:i?t.copyFailed:``}),(0,Y.jsx)(ve,{text:e}),(0,Y.jsx)(`p`,{className:`muted implementation-license`,children:t.license})]})}function ve({text:e}){let t=e.verification,n=a([1,2,3,4,5],[Math.LN2,Math.log(4),0,Math.LN2],[1,0,0,1],.25),i=[[`w_1`,`1/2`,n.weights[0]],[`w_2`,`3/8`,n.weights[1]],[`w_3`,`0`,n.weights[2]],[`w_4`,`1/16`,n.weights[3]],[`A`,`15/16`,n.accumulatedOpacity]];return(0,Y.jsxs)(`details`,{className:`in-depth implementation-verification`,children:[(0,Y.jsx)(`summary`,{children:t.summary}),t.paragraphs.map(e=>(0,Y.jsx)(`p`,{children:(0,Y.jsx)(r,{text:e})},e)),(0,Y.jsx)(`h4`,{children:t.exactHeading}),(0,Y.jsx)(`p`,{children:(0,Y.jsx)(r,{text:t.exactIntro})}),(0,Y.jsx)(`div`,{className:`table-scroll`,tabIndex:0,children:(0,Y.jsxs)(`table`,{className:`numbers-table implementation-exact`,children:[(0,Y.jsx)(`thead`,{children:(0,Y.jsxs)(`tr`,{children:[(0,Y.jsx)(`th`,{scope:`col`}),(0,Y.jsx)(`th`,{scope:`col`,children:t.expected}),(0,Y.jsx)(`th`,{scope:`col`,children:t.computed})]})}),(0,Y.jsx)(`tbody`,{children:i.map(([e,t,n])=>(0,Y.jsxs)(`tr`,{children:[(0,Y.jsx)(`th`,{scope:`row`,children:(0,Y.jsx)(o,{tex:e})}),(0,Y.jsx)(`td`,{children:t}),(0,Y.jsx)(`td`,{children:(0,Y.jsx)(`code`,{children:String(n)})})]},e))})]})}),(0,Y.jsx)(`h4`,{children:t.toleranceHeading}),t.tolerance.map(e=>(0,Y.jsx)(`p`,{children:(0,Y.jsx)(r,{text:e})},e))]})}export{se as default};