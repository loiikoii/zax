// =============================================================================
// CONFIGURATION & METADATA
// =============================================================================

function getManifest() {
    return JSON.stringify({
        "id": "123",
        "name": "123",
        "version": "1.2.3",
        "baseUrl": "https://123av.org",
        "referrer": "https://123av.org/",
        "iconUrl": "https://123av.org/assets/123av/favicon.png",
        "isEnabled": true,
        "isAdult": true,
        "type": "MOVIE",
        "layoutType": "HORIZONTAL",
        "subtitleCat": true
    });
}

function getHomeSections() {
    return JSON.stringify([
        { slug: 'dm539/vi/new', title: 'Mới Cập Nhật', type: 'Horizontal', path: '' },
        { slug: 'dm301/vi/today-hot', title: 'Hot Ngày', type: 'Horizontal', path: '' },
        { slug: 'dm170/vi/weekly-hot', title: 'Hot Tuần', type: 'Horizontal', path: '' },
        { slug: 'dm273/vi/monthly-hot', title: 'Hot Tháng', type: 'Horizontal', path: '' },
        { slug: 'dm817/vi/uncensored-leak', title: 'Rò Rỉ', type: 'Horizontal', path: '' },
        { slug: 'dm230/vi', title: 'Trang Chủ (VI)', type: 'Horizontal', path: '' },
        { slug: 'vi/actresses', title: 'Nữ Diễn Viên', type: 'Horizontal', path: '' },
        { slug: 'vi/makers', title: 'Nhà Sản Xuất', type: 'Grid', path: '' }
    ]);
}

function getPrimaryCategories() {
    return JSON.stringify([
        { name: 'Mới cập nhật', slug: 'dm539/vi/new' },
        { name: 'Hot ngày', slug: 'dm301/vi/today-hot' },
        { name: 'Hot tuần', slug: 'dm170/vi/weekly-hot' },
        { name: 'Hot tháng', slug: 'dm273/vi/monthly-hot' },
        { name: 'Rò rỉ', slug: 'dm817/vi/uncensored-leak' },
        { name: 'Trang chủ VI', slug: 'dm230/vi' },
        { name: 'Nữ diễn viên', slug: 'vi/actresses' },
        { name: 'Thể loại', slug: 'vi/genres' },
        { name: 'Nhà sản xuất', slug: 'vi/makers' }
    ]);
}

function getFilterConfig() {
    return JSON.stringify({
        sort: [
            { name: 'Mới nhất', value: 'new' },
            { name: 'Hôm nay', value: 'today' },
            { name: 'Tuần này', value: 'week' },
            { name: 'Tháng này', value: 'month' }
        ],
        category: [
            { name: "Mới cập nhật", value: "dm539/vi/new" },
            { name: "Hot ngày", value: "dm301/vi/today-hot" },
            { name: "Hot tuần", value: "dm170/vi/weekly-hot" },
            { name: "Hot tháng", value: "dm273/vi/monthly-hot" },
            { name: "Rò rỉ", value: "dm817/vi/uncensored-leak" },
            { name: "Trang chủ VI", value: "dm230/vi" },
            { name: "Nữ diễn viên", value: "vi/actresses" },
            { name: "Tất cả thể loại", value: "vi/genres" },
            { name: "Nhà sản xuất", value: "vi/makers" }
        ]
    });
}

// =============================================================================
// URL GENERATION
// =============================================================================

function getUrlList(slug, filtersJson) {
    var filters = {};
    try {
        filters = JSON.parse(filtersJson || "{}");
    } catch (e) {
        filters = {};
    }
    var page = parseInt(filters.page, 10) || 1;
    var baseUrl = "https://123av.org";

    var path = String(slug || "dm539/vi/new").trim();
    if (path.indexOf("http") === 0) {
        path = path.replace(/^https?:\/\/[^\/]+/i, "");
    }
    if (path.indexOf("/") === 0) {
        path = path.substring(1);
    }

    if (
        path.indexOf("vi/") !== 0 &&
        path.indexOf("en/") !== 0 &&
        path.indexOf("ja/") !== 0 &&
        !/^dm\d+\//i.test(path)
    ) {
        path = "vi/" + path;
    }

    var url = baseUrl + "/" + path;
    url += (url.indexOf("?") !== -1 ? "&" : "?") + "page=" + page;

    if (filters.sort && filters.sort !== "new") {
        url += "&sort=" + encodeURIComponent(filters.sort);
    }

    return url;
}

function getUrlSearch(keyword, filtersJson) {
    var filters = {};
    try {
        filters = JSON.parse(filtersJson || "{}");
    } catch (e) {
        filters = {};
    }
    var page = parseInt(filters.page, 10) || 1;
    var cleanKeyword = encodeURIComponent(String(keyword || "").trim());
    return "https://123av.org/vi/search/" + cleanKeyword + "?page=" + page;
}

function getUrlDetail(slug) {
    if (!slug) return "https://123av.org/dm230/vi";
    var cleanSlug = String(slug).trim().split("#")[0];

    if (cleanSlug.indexOf("http") === 0) return cleanSlug;
    if (cleanSlug.indexOf("/") === 0) return "https://123av.org" + cleanSlug;
    if (/^(?:vi|en|ja)\//i.test(cleanSlug)) return "https://123av.org/" + cleanSlug;
    if (/^dm\d+\//i.test(cleanSlug)) return "https://123av.org/" + cleanSlug;
    return "https://123av.org/vi/" + cleanSlug;
}

function getUrlCategories() { return "https://123av.org/vi/genres"; }
function getUrlCountries() { return ""; }
function getUrlYears() { return ""; }

// =============================================================================
// PARSERS & STREAM EXTRACTORS
// =============================================================================

var PluginUtils = {
    cleanText: function (text) {
        if (!text) return "";
        return String(text).replace(/<[^>]*>/g, "")
            .replace(/&amp;/g, "&")
            .replace(/&quot;/g, '"')
            .replace(/&#039;/g, "'")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/\s+/g, " ")
            .trim();
    },
    getMeta: function (html, property) {
        if (!html) return "";
        var regex1 = new RegExp('(?:property|name)=["\']' + property + '["\'][^>]*content=(["\'])(.*?)\\1', 'i');
        var regex2 = new RegExp('content=(["\'])(.*?)\\1[^>]*(?:property|name)=["\']' + property + '["\']', 'i');
        var match = html.match(regex1) || html.match(regex2);
        return match ? match[2] : "";
    },
    normalizeUrl: function (rawUrl, baseOrigin) {
        var u = String(rawUrl || "").trim();
        if (!u || u.indexOf("javascript:") === 0 || u.indexOf("about:blank") === 0) return "";
        if (u.indexOf("data:") === 0 || u.indexOf("blob:") === 0) return "";
        if (u.indexOf("http://") === 0 || u.indexOf("https://") === 0) return u;
        if (u.indexOf("//") === 0) return "https:" + u;
        var origin = baseOrigin || "https://123av.org";
        if (u.indexOf("/") === 0) return origin + u;
        return origin + "/" + u;
    },
    isAdOrPopupUrl: function (url) {
        var s = String(url || "").toLowerCase();
        if (!s) return true;
        return /(?:\/ads?\/|\/banner|popunder|popup|click|track|analytics|stat|pixel|exoclick|juicyads|trafficjunky|hilltopads|adsterra|propeller|mgid|taboola|outbrain|doubleclick|googlesyndication|facebook\.com|twitter\.com|x\.com|t\.co|bet|casino|slot|promo|sponsor|redirect|out\.php|go\.php|aff|offer|campaign|utm_)/i.test(s);
    },
    isCleanPlayerUrl: function (url, pageOrigin) {
        var clean = String(url || "").trim();
        if (!clean || PluginUtils.isAdOrPopupUrl(clean)) return false;
        var lower = clean.toLowerCase();
        if (lower.indexOf(".m3u8") !== -1 || lower.indexOf(".mp4") !== -1 || lower.indexOf("surrit.com") !== -1) {
            return true;
        }
        var origin = (pageOrigin || "https://123av.org").replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
        if (origin && lower.indexOf(origin) !== -1 && /(?:embed|player|watch|stream)/i.test(lower)) {
            return true;
        }
        return /(?:embed|player|stream|sixyik|nineyu|fourhoi)/i.test(lower);
    },
    extractPosterFromHtml: function (htmlSnippet, baseOrigin) {
        var snippet = String(htmlSnippet || "");
        if (!snippet) return "";

        var imgTags = snippet.match(/<img\b[^>]*>/gi) || [];
        for (var i = 0; i < imgTags.length; i++) {
            var tag = imgTags[i];
            var srcMatch = tag.match(/\bsrc=["']([^"']+)["']/i);
            var dataSrcMatch = tag.match(/\bdata-src=["']([^"']+)["']/i);
            var rawCandidate = (srcMatch && srcMatch[1] && srcMatch[1].indexOf("javascript:") !== 0)
                ? srcMatch[1]
                : (dataSrcMatch ? dataSrcMatch[1] : "");

            var candidate = PluginUtils.normalizeUrl(rawCandidate, baseOrigin);
            if (!candidate || candidate.indexOf("logo") !== -1 || candidate.indexOf("favicon") !== -1) continue;
            return candidate;
        }

        var bgMatch = snippet.match(/background-image\s*:\s*url\(['"]?([^'")]+)['"]?\)/i);
        if (bgMatch) {
            var bgUrl = PluginUtils.normalizeUrl(bgMatch[1], baseOrigin);
            if (bgUrl && bgUrl.indexOf("logo") === -1) return bgUrl;
        }

        return "";
    },
    decodePlayerJson: function (escapedStr) {
        try {
            var cleanStr = String(escapedStr || "").replace(/\\u([0-9a-fA-F]{4})/g, function (match, grp) {
                return String.fromCharCode(parseInt(grp, 16));
            }).replace(/\\"/g, '"').replace(/\\\//g, '/');
            var parsed = JSON.parse(cleanStr);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    },
    extractStreamCandidates: function (htmlContent, pageUrl) {
        var html = String(htmlContent || "");
        var hlsList = [];
        var embedList = [];
        var seen = {};

        var addStream = function (url, isEmbed, label) {
            var clean = PluginUtils.normalizeUrl(url, "https://123av.org");
            if (!clean || clean.indexOf("mrstcdn.store") !== -1) return;
            if (PluginUtils.isAdOrPopupUrl(clean)) return;
            var key = clean + "|" + (isEmbed ? "1" : "0");
            if (seen[key]) return;
            seen[key] = true;

            var item = {
                url: clean,
                isEmbed: !!isEmbed,
                label: label || (isEmbed ? "Embed" : "HLS")
            };
            if (isEmbed) {
                embedList.push(item);
            } else {
                hlsList.push(item);
            }
        };

        // 1. Direct .m3u8 URLs
        var m3u8Matches = html.match(/https?:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*/gi) || [];
        for (var i = 0; i < m3u8Matches.length; i++) {
            addStream(m3u8Matches[i].replace(/\\\//g, "/"), false, "HLS #" + (hlsList.length + 1));
            if (hlsList.length > 0) return hlsList;
        }

        // 2. UUID gắn với surrit / sixyik / nineyu / fourhoi -> dựng playlist.m3u8
        var cdnUuidRegex = /(?:https?:)?\/\/[a-z0-9.-]*(?:surrit|sixyik|nineyu|fourhoi)\.com\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi;
        var cdnMatch;
        while ((cdnMatch = cdnUuidRegex.exec(html)) !== null) {
            var uid = cdnMatch[1];
            addStream("https://surrit.com/" + uid + "/playlist.m3u8", false, "HLS #" + (hlsList.length + 1));
            if (hlsList.length > 0) return hlsList;
        }

        // 3. eval() packed code -> tái tạo UUID
        var evalMatch = html.match(/eval\(function\(p,a,c,k,e,d\)[\s\S]*?'([^']+)'\.split\('\|'\)/i);
        if (evalMatch) {
            var parts = evalMatch[1].split("|");
            var uuidParts = [];
            for (var p = 0; p < parts.length; p++) {
                if (parts[p].match(/^[0-9a-f]{8,12}$/i)) uuidParts.push(parts[p]);
            }
            if (uuidParts.length >= 5) {
                var evalUuid = uuidParts[0] + "-" + uuidParts[1] + "-" + uuidParts[2] + "-" + uuidParts[3] + "-" + uuidParts[4];
                addStream("https://surrit.com/" + evalUuid + "/playlist.m3u8", false, "Eval HLS");
                if (hlsList.length > 0) return hlsList;
            }
        }

        // 4. Chỉ lấy iframe sạch có dấu hiệu trình phát, bỏ mọi iframe quảng cáo/popup
        var iframeRegex = /<iframe[^>]+(?:src|data-src)=["']([^"']+)["'][^>]*>/gi;
        var ifMatch;
        while ((ifMatch = iframeRegex.exec(html)) !== null) {
            var src = ifMatch[1];
            if (PluginUtils.isCleanPlayerUrl(src, pageUrl)) {
                addStream(src, true, "Player #" + (embedList.length + 1));
            }
        }

        // Ưu tiên luồng HLS trực tiếp trước để tránh mở khung nhúng dính popup
        var merged = hlsList.concat(embedList);
        if (merged.length === 0 && pageUrl && !PluginUtils.isAdOrPopupUrl(pageUrl)) {
            merged.push({
                url: pageUrl,
                isEmbed: true,
                label: "Trang phim"
            });
        }

        return merged;
    }
};

function parseListResponse(html) {
    try {
        html = String(html || "");
        var movies = [];
        var seenSlugs = {};
        var baseOrigin = "https://123av.org";

        var parts = html.split('class="thumbnail group');
        if (parts.length > 1) {
            for (var i = 1; i < parts.length; i++) {
                var cardHtml = parts[i];

                var nextIdx = cardHtml.indexOf('thumbnail group');
                if (nextIdx !== -1) {
                    cardHtml = cardHtml.substring(0, nextIdx);
                }

                var hrefMatch = cardHtml.match(/href=["']([^"']*(?:vi|en|ja)\/[^"']+?)["']/i) ||
                                cardHtml.match(/href=["']([^"'#?]+)["']/i);
                if (!hrefMatch) continue;

                var cleanHref = hrefMatch[1].split("#")[0].split("?")[0].trim();
                var pathOnly = cleanHref.replace(/^https?:\/\/[^\/]+/i, "");
                if (pathOnly.indexOf("/") === 0) pathOnly = pathOnly.substring(1);

                var normalizedPath = pathOnly.replace(/^dm\d+\//i, "");
                if (!normalizedPath || normalizedPath.indexOf("javascript:") === 0) continue;

                var slug = normalizedPath;
                if (seenSlugs[slug]) continue;
                seenSlugs[slug] = true;

                var codeMatch = slug.match(/([a-z0-9]+-[a-z0-9_-]+)$/i);
                var videoCode = codeMatch ? codeMatch[1].toUpperCase() : slug.toUpperCase();

                var titleLinkMatch = cardHtml.match(/<a[^>]*class="[^"]*text-secondary[^"]*"[^>]*>([\s\S]*?)<\/a>/i);
                var altMatch = cardHtml.match(/\balt=["']([^"']+)["']/i);
                var title = (titleLinkMatch ? PluginUtils.cleanText(titleLinkMatch[1]) : "") ||
                            (altMatch ? PluginUtils.cleanText(altMatch[1]) : "") ||
                            videoCode;

                var poster = PluginUtils.extractPosterFromHtml(cardHtml, baseOrigin);

                var durSpanMatch = cardHtml.match(/<span[^>]*class="[^"]*rounded-lg[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
                var duration = durSpanMatch ? PluginUtils.cleanText(durSpanMatch[1]).replace(/\s*:\s*/g, ":") : "";

                movies.push({
                    id: slug,
                    title: title,
                    posterUrl: poster,
                    backdropUrl: poster,
                    description: duration ? "Thời lượng: " + duration : "",
                    year: 0,
                    quality: "HD",
                    episode_current: duration || "Full",
                    lang: videoCode
                });
            }
        }

        var currentPage = 1;
        var totalPages = 1;

        var activePageMatch = html.match(/class="[^"]*active[^"]*"[^>]*>(\d+)<\/span>/i) ||
                              html.match(/class="[^"]*active[^"]*"[^>]*>(\d+)<\/a>/i);
        if (activePageMatch) currentPage = parseInt(activePageMatch[1], 10) || 1;

        var pageLinks = html.match(/[?&]page=(\d+)/g);
        if (pageLinks) {
            for (var p = 0; p < pageLinks.length; p++) {
                var numMatch = pageLinks[p].match(/\d+/);
                if (numMatch) {
                    var num = parseInt(numMatch[0], 10);
                    if (num > totalPages) totalPages = num;
                }
            }
        }

        return JSON.stringify({
            items: movies,
            pagination: {
                currentPage: currentPage,
                totalPages: Math.max(totalPages, currentPage),
                totalItems: movies.length,
                itemsPerPage: 20
            }
        });
    } catch (e) {
        return JSON.stringify({
            items: [],
            pagination: {
                currentPage: 1,
                totalPages: 1,
                totalItems: 0,
                itemsPerPage: 20
            }
        });
    }
}

function parseSearchResponse(html) {
    return parseListResponse(html);
}

function parseMovieDetail(htmlContent, pageUrl) {
    try {
        htmlContent = String(htmlContent || "");
        var title = PluginUtils.getMeta(htmlContent, "og:title") || "";
        var thumb = PluginUtils.normalizeUrl(PluginUtils.getMeta(htmlContent, "og:image") || "", "https://123av.org");
        var desc = PluginUtils.getMeta(htmlContent, "og:description") || "";

        var coverMatch = htmlContent.match(/style="background-image:url\(['"]?([^'")]+cover\.jpg[^'")]+)['"]?\)"/i) ||
                         htmlContent.match(/background-image:url\(['"]?([^'")]+cover\.jpg[^'")]+)['"]?\)/i) ||
                         htmlContent.match(/src="([^"]+cover\.jpg[^"]*)"/i);
        if (coverMatch) {
            thumb = PluginUtils.normalizeUrl(coverMatch[1], "https://123av.org");
        } else if (!thumb || thumb.indexOf("logo-square.png") !== -1 || thumb.indexOf("logo") !== -1) {
            var coverGenericMatch = htmlContent.match(/https?:\/\/[^\s"'><]+?\/cover\.jpg[^\s"'><]*/i);
            if (coverGenericMatch) {
                thumb = coverGenericMatch[0];
            }
        }

        var releaseMatch = htmlContent.match(/<dt>(?:Release date|Ngày phát hành)<\/dt>\s*<dd>([^<]+)<\/dd>/i);
        var year = 0;
        if (releaseMatch) {
            var yr = parseInt(releaseMatch[1].substring(0, 4), 10);
            if (yr) year = yr;
        }

        var actors = [];
        var actorPattern = /href="[^"]*\/actresses\/[^"]+">([^<]+)<\/a>/gi;
        var match;
        while ((match = actorPattern.exec(htmlContent)) !== null) {
            var aName = PluginUtils.cleanText(match[1]);
            if (aName && actors.indexOf(aName) === -1) actors.push(aName);
        }

        var genres = [];
        var genrePattern = /href="[^"]*\/genres\/[^"]+">([^<]+)<\/a>/gi;
        while ((match = genrePattern.exec(htmlContent)) !== null) {
            var gName = PluginUtils.cleanText(match[1]);
            if (gName && genres.indexOf(gName) === -1) genres.push(gName);
        }

        var director = "";
        var dirMatch = htmlContent.match(/<dt>(?:Maker|Nhà sản xuất)<\/dt>\s*<dd>[\s\S]*?href="[^"]*">([^<]+)<\/a>/i);
        if (dirMatch) director = PluginUtils.cleanText(dirMatch[1]);

        var slug = "";
        var canonicalUrl = "";
        var canonicalMatch = htmlContent.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
        if (canonicalMatch) {
            canonicalUrl = canonicalMatch[1];
            var slugMatch = canonicalUrl.match(/\/(?:v\/)?([^\/?#]+)$/);
            if (slugMatch) slug = slugMatch[1];
        }

        var fallbackPlayUrl = pageUrl || canonicalUrl || (slug ? ("https://123av.org/vi/" + slug) : "https://123av.org/dm230/vi");
        var servers = [];
        var playerJsonMatch = /player\(\s*JSON\.parse\(\s*['"]([^'"]+)['"]\s*\)/i.exec(htmlContent);

        if (playerJsonMatch) {
            var playerItems = PluginUtils.decodePlayerJson(playerJsonMatch[1]);
            var episodes = [];
            for (var i = 0; i < playerItems.length; i++) {
                var item = playerItems[i] || {};
                var itemUrl = PluginUtils.normalizeUrl(item.url, "https://123av.org");
                if (itemUrl && PluginUtils.isAdOrPopupUrl(itemUrl)) continue;
                episodes.push({
                    id: itemUrl || fallbackPlayUrl,
                    name: "Server HD #" + (item.name || (i + 1)),
                    slug: "server-" + (i + 1)
                });
            }
            if (episodes.length > 0) {
                servers.push({
                    name: "123AV Play",
                    episodes: episodes
                });
            }
        }

        if (servers.length === 0) {
            var candidates = PluginUtils.extractStreamCandidates(htmlContent, fallbackPlayUrl);
            var fallbackEpisodes = [];
            for (var c = 0; c < candidates.length; c++) {
                fallbackEpisodes.push({
                    id: candidates[c].url,
                    name: candidates[c].label,
                    slug: "stream-" + (c + 1)
                });
            }
            servers.push({
                name: "123AV Sources",
                episodes: fallbackEpisodes.length > 0 ? fallbackEpisodes : [{
                    id: fallbackPlayUrl,
                    name: "Full",
                    slug: "full"
                }]
            });
        }

        return JSON.stringify({
            id: slug,
            title: PluginUtils.cleanText(title),
            posterUrl: thumb,
            backdropUrl: thumb,
            description: PluginUtils.cleanText(desc),
            year: year,
            rating: 0,
            quality: "HD",
            servers: servers,
            episode_current: "Full",
            lang: "Vi",
            category: genres.join(", "),
            country: "Japan",
            director: director,
            casts: actors.join(", ")
        });
    } catch (e) {
        return "null";
    }
}

function parseDetailResponse(htmlContent, pageUrl) {
    var html = String(htmlContent || "");
    var candidates = PluginUtils.extractStreamCandidates(html, pageUrl);
    var chosen = candidates.length > 0 ? candidates[0] : {
        url: pageUrl || "",
        isEmbed: true
    };

    return JSON.stringify({
        url: chosen.url,
        isEmbed: !!chosen.isEmbed,
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Referer": "https://123av.org/",
            "Origin": "https://123av.org"
        },
        subtitles: []
    });
}

function parseCategoriesResponse(html) {
    try {
        html = String(html || "");
        var categories = [];
        var genreRegex = /<a[^>]+href="([^"]*\/genres\/([^"\/?#]+))"[^>]*>([\s\S]*?)<\/a>/gi;
        var foundGenres = {};
        var match;

        while ((match = genreRegex.exec(html)) !== null) {
            var slug = "vi/genres/" + match[2];
            var name = PluginUtils.cleanText(match[3]).replace(/\d+,\d+|\d+/g, '').trim();
            if (!name || name.length < 2) continue;

            if (!foundGenres[slug]) {
                categories.push({ name: name, slug: slug });
                foundGenres[slug] = true;
            }
        }
        return JSON.stringify(categories);
    } catch (e) {
        return "[]";
    }
}

function parseCountriesResponse(html) { return "[]"; }
function parseYearsResponse(html) { return "[]"; }
