// =============================================================================
// CONFIGURATION & METADATA
// =============================================================================

function getManifest() {
    return JSON.stringify({
        "id": "sup",
        "name": "Sup",
        "version": "1.1.1",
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
    var rawKeyword = String(keyword || "").trim().replace(/\s+/g, "-");
    var cleanKeyword = encodeURIComponent(rawKeyword).replace(/%2D/gi, "-");
    var url = "https://123av.org/vi/search/" + cleanKeyword;
    if (page > 1) {
        url += "?page=" + page;
    }
    return url;
}

function getUrlDetail(slug) {
    if (!slug) return "https://123av.org/dm230/vi";
    var cleanSlug = String(slug).trim().split("#")[0];

    var duplicateIdx = cleanSlug.indexOf("http", 1);
    if (duplicateIdx !== -1) {
        cleanSlug = cleanSlug.substring(duplicateIdx);
    }

    if (cleanSlug.indexOf("http") === 0) return cleanSlug;
    cleanSlug = cleanSlug.replace(/^https?:\/\/[^\/]+/i, "");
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
    toExactPathSlug: function (rawUrl, prefixFallback) {
        var u = String(rawUrl || "").trim().split("#")[0].split("?")[0];
        u = u.replace(/^https?:\/\/[^\/]+/i, "").replace(/^\/+/, "");
        if (!u) return "";
        if (/^(?:dm\d+\/)?(?:vi|en|ja)\//i.test(u)) return u;
        if (prefixFallback && u.indexOf(prefixFallback) === 0) return "vi/" + u;
        return "vi/" + u;
    },
    isRankingActressLink: function (href, name) {
        var h = decodeURIComponent(String(href || "")).toLowerCase();
        var n = String(name || "").toLowerCase();
        if (/(?:ranking|top-|top\b|best-|popular|202\d|xep-hang|xếp hạng|bảng xếp hạng)/i.test(h)) return true;
        if (/(?:bảng xếp hạng|xếp hạng|ranking|top\s*\d+|202\d)/i.test(n)) return true;
        return false;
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
    parseCardsFromHtml: function (html, excludeSlug, excludeActors) {
        var src = String(html || "");
        var movies = [];
        var seenSlugs = {};
        var baseOrigin = "https://123av.org";
        var currentSlugClean = String(excludeSlug || "").toLowerCase().replace(/^\/+/, "");
        var actorList = excludeActors || [];

        var parts = src.split('class="thumbnail group');
        if (parts.length <= 1) return movies;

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
            if (normalizedPath.indexOf("actresses/") === 0 || normalizedPath.indexOf("genres/") === 0 || normalizedPath.indexOf("makers/") === 0) continue;

            var slug = normalizedPath;
            if (currentSlugClean && slug.toLowerCase().indexOf(currentSlugClean) !== -1) continue;
            if (seenSlugs[slug]) continue;

            var codeMatch = slug.match(/([a-z0-9]+-[a-z0-9_-]+)$/i);
            var videoCode = codeMatch ? codeMatch[1].toUpperCase() : slug.toUpperCase();

            var titleLinkMatch = cardHtml.match(/<a[^>]*class="[^"]*text-secondary[^"]*"[^>]*>([\s\S]*?)<\/a>/i);
            var altMatch = cardHtml.match(/\balt=["']([^"']+)["']/i);
            var title = (titleLinkMatch ? PluginUtils.cleanText(titleLinkMatch[1]) : "") ||
                        (altMatch ? PluginUtils.cleanText(altMatch[1]) : "") ||
                        videoCode;

            var isSameActor = false;
            if (actorList.length > 0) {
                var cardLower = (title + " " + PluginUtils.cleanText(cardHtml)).toLowerCase();
                for (var a = 0; a < actorList.length; a++) {
                    var actorName = String(actorList[a] || "").toLowerCase().trim();
                    if (actorName.length >= 2 && cardLower.indexOf(actorName) !== -1) {
                        isSameActor = true;
                        break;
                    }
                }
            }
            if (isSameActor) continue;

            seenSlugs[slug] = true;

            var poster = PluginUtils.extractPosterFromHtml(cardHtml, baseOrigin);
            var durSpanMatch = cardHtml.match(/<span[^>]*class="[^"]*rounded-lg[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
            var duration = durSpanMatch ? PluginUtils.cleanText(durSpanMatch[1]).replace(/\s*:\s*/g, ":") : "";

            movies.push({
                id: slug,
                slug: slug,
                title: title,
                posterUrl: poster,
                thumbUrl: poster,
                backdropUrl: poster,
                description: duration ? "Thời lượng: " + duration : "",
                year: 0,
                quality: "HD",
                episode_current: duration || "Full",
                lang: videoCode
            });
        }

        return movies;
    },
    parseSearchFallback: function (html) {
        var src = String(html || "");
        var movies = [];
        var seenSlugs = {};
        var baseOrigin = "https://123av.org";
        var linkRegex = /<a\b[^>]*href=["']([^"']*\/(?:vi|en|ja)\/[a-z0-9]+-[a-z0-9_-]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        var match;

        while ((match = linkRegex.exec(src)) !== null) {
            var rawHref = match[1].split("#")[0].split("?")[0].trim();
            var pathOnly = rawHref.replace(/^https?:\/\/[^\/]+/i, "").replace(/^\/+/, "").replace(/^dm\d+\//i, "");
            if (!pathOnly || /^(?:actresses|genres|makers|search)(?:\/|$)/i.test(pathOnly)) continue;
            if (seenSlugs[pathOnly]) continue;

            var codeMatch = pathOnly.match(/([a-z0-9]+-[a-z0-9_-]+)$/i);
            var videoCode = codeMatch ? codeMatch[1].toUpperCase() : pathOnly.toUpperCase();
            var title = PluginUtils.cleanText(match[2]) || videoCode;
            var poster = PluginUtils.extractPosterFromHtml(match[0], baseOrigin);

            seenSlugs[pathOnly] = true;
            movies.push({
                id: pathOnly,
                slug: pathOnly,
                title: title,
                posterUrl: poster,
                thumbUrl: poster,
                backdropUrl: poster,
                description: "",
                year: 0,
                quality: "HD",
                episode_current: "Full",
                lang: videoCode
            });
        }

        return movies;
    },
    extractSuggestedMovies: function (html, currentSlug, excludeActors) {
        var src = String(html || "");
        var lower = src.toLowerCase();
        var markers = ["cùng thể loại", "có thể bạn sẽ thích", "tương tự", "you may also like", "similar", "đề xuất", "related", "recommended"];
        var startIdx = -1;

        for (var m = 0; m < markers.length; m++) {
            var pos = lower.indexOf(markers[m]);
            if (pos !== -1) {
                var cardPos = src.indexOf('class="thumbnail group', pos);
                if (cardPos !== -1) {
                    startIdx = Math.max(0, cardPos - 20);
                    break;
                }
            }
        }

        if (startIdx === -1) {
            startIdx = Math.floor(src.length * 0.45);
        }

        return PluginUtils.parseCardsFromHtml(src.substring(startIdx), currentSlug, excludeActors).slice(0, 12);
    },
    extractStreamQuick: function (html) {
        var src = String(html || "")
            .replace(/\\\//g, "/")
            .replace(/\\x2d/gi, "-")
            .replace(/%2d/gi, "-");

        var urls = [];
        var seen = {};
        var pushUrl = function (u) {
            var clean = String(u || "").trim();
            if (!clean || clean.indexOf("mrstcdn.store") !== -1) return;
            if (!seen[clean]) {
                seen[clean] = true;
                urls.push(clean);
            }
        };

        var cMatch = src.match(/https?:\/\/c\.surrit\.com\/[^"'\s<>\\]*\.m3u8[^"'\s<>\\]*/i);
        if (cMatch) pushUrl(cMatch[0]);

        var sMatch = src.match(/https?:\/\/(?:www\.)?surrit\.com\/[^"'\s<>\\]*\.m3u8[^"'\s<>\\]*/i);
        if (sMatch) pushUrl(sMatch[0]);

        if (urls.length > 0) return urls;

        var cdnUuidMatch = src.match(/(?:https?:)?\/\/([a-z0-9.-]*(?:surrit|sixyik|nineyu|fourhoi)\.com)\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
        if (cdnUuidMatch) {
            var uuid = cdnUuidMatch[2];
            pushUrl("https://c.surrit.com/" + uuid + "/playlist.m3u8");
            pushUrl("https://surrit.com/" + uuid + "/playlist.m3u8");
            return urls;
        }

        return [];
    },
    unpackEvalBlocks: function (html) {
        var src = String(html || "");
        var result = src;
        var marker = "eval(function(p,a,c,k,e,";
        var searchFrom = 0;
        var unpackedCount = 0;

        while (unpackedCount < 2) {
            var idx = src.indexOf(marker, searchFrom);
            if (idx === -1) break;

            var tail = src.substring(idx, Math.min(src.length, idx + 3500));
            var endMatch = tail.match(/,\s*(\d+)\s*,\s*(\d+)\s*,\s*(['"])([\s\S]*?)\3\s*\.split\s*\(\s*(['"])\|\5\s*\)/);
            if (!endMatch) {
                searchFrom = idx + marker.length;
                continue;
            }

            var a = parseInt(endMatch[1], 10);
            var c = parseInt(endMatch[2], 10);
            var k = endMatch[4].split("|");

            var argsPart = tail.substring(0, endMatch.index);
            var pMatch = argsPart.match(/return\s+p\s*\}\s*\(\s*(['"])([\s\S]*?)\1\s*,\s*$/);
            if (!pMatch) {
                pMatch = argsPart.match(/\)\s*\(\s*(['"])([\s\S]*?)\1\s*,\s*$/);
            }

            if (pMatch && a > 1 && c > 0) {
                var p = pMatch[2].replace(/\\'/g, "'").replace(/\\"/g, '"');
                var dict = {};
                var count = c;
                while (count--) {
                    var keyStr = count.toString(a);
                    dict[keyStr] = (k[count] && k[count].length > 0) ? k[count] : keyStr;
                }

                var unpacked = p.replace(/\b[0-9a-zA-Z]+\b/g, function (token) {
                    return Object.prototype.hasOwnProperty.call(dict, token) ? dict[token] : token;
                });
                result += "\n" + unpacked;
                unpackedCount++;
            }

            searchFrom = idx + endMatch.index + endMatch[0].length;
        }

        return result;
    },
    extractStreamsFromHtml: function (html) {
        var quick = PluginUtils.extractStreamQuick(html);
        if (quick.length > 0) return quick;

        var expandedHtml = PluginUtils.unpackEvalBlocks(html);
        var content = expandedHtml
            .replace(/\\\//g, "/")
            .replace(/\\x2d/gi, "-")
            .replace(/%2d/gi, "-");

        var urls = [];
        var seen = {};

        var pushUrl = function (u) {
            var clean = String(u || "").trim();
            if (!clean || clean.indexOf("mrstcdn.store") !== -1) return;
            if (!seen[clean]) {
                seen[clean] = true;
                urls.push(clean);
            }
        };

        var cMatches = content.match(/https?:\/\/c\.surrit\.com\/[^"'\s<>\\]*\.m3u8[^"'\s<>\\]*/gi) || [];
        for (var m = 0; m < cMatches.length; m++) {
            pushUrl(cMatches[m]);
        }
        var sMatches = content.match(/https?:\/\/(?:www\.)?surrit\.com\/[^"'\s<>\\]*\.m3u8[^"'\s<>\\]*/gi) || [];
        for (var m2 = 0; m2 < sMatches.length; m2++) {
            pushUrl(sMatches[m2]);
        }
        if (urls.length > 0) return urls;

        var cdnUuidMatch = content.match(/(?:https?:)?\/\/([a-z0-9.-]*(?:surrit|sixyik|nineyu|fourhoi)\.com)\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
        if (cdnUuidMatch) {
            var uuid = cdnUuidMatch[2];
            pushUrl("https://c.surrit.com/" + uuid + "/playlist.m3u8");
            pushUrl("https://surrit.com/" + uuid + "/playlist.m3u8");
            return urls;
        }

        var uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
        var matches = content.match(uuidRegex) || [];
        var blacklist = ["snaptrckr", "user_uuid", "popunder", "banner", "monitoring", "crypto", "randomuuid", "generateuuid", "analytics", "sentry", "session", "csrf", "token"];
        var streamHints = ["surrit", "sixyik", "nineyu", "fourhoi", "playlist.m3u8", "m3u8", "480p", "720p", "1080p", "video", "plyr", "blob:"];

        for (var i = 0; i < matches.length; i++) {
            var u = matches[i];
            var idx = content.indexOf(u);
            if (idx === -1) continue;
            var context = content.substring(Math.max(0, idx - 100), Math.min(content.length, idx + 100)).toLowerCase();

            var isBad = false;
            for (var j = 0; j < blacklist.length; j++) {
                if (context.indexOf(blacklist[j]) !== -1) {
                    isBad = true;
                    break;
                }
            }
            if (isBad) continue;

            var hasHint = false;
            for (var h = 0; h < streamHints.length; h++) {
                if (context.indexOf(streamHints[h]) !== -1) {
                    hasHint = true;
                    break;
                }
            }
            if (hasHint) {
                pushUrl("https://c.surrit.com/" + u + "/playlist.m3u8");
                pushUrl("https://surrit.com/" + u + "/playlist.m3u8");
                break;
            }
        }

        return urls;
    }
};

function parseListResponse(html) {
    try {
        html = String(html || "");
        var movies = PluginUtils.parseCardsFromHtml(html, "", []);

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
    try {
        var raw = String(html || "");
        var parsed = JSON.parse(parseListResponse(raw));
        if (!parsed.items || parsed.items.length === 0) {
            var fallbackItems = PluginUtils.parseSearchFallback(raw);
            if (fallbackItems.length > 0) {
                parsed.items = fallbackItems;
            }
        }

        // Bóc mã/từ khóa từ <title> hoặc heading để ưu tiên phim khớp từ khóa
        var titleMatch = raw.match(/<title[^>]*>([^<]+)<\/title>/i);
        var titleText = titleMatch ? PluginUtils.cleanText(titleMatch[1]).toLowerCase() : "";
        var codeMatch = titleText.match(/\b([a-z0-9]{2,8}-\d{2,5})\b/i);

        if (codeMatch && parsed.items && parsed.items.length > 0) {
            var targetCode = codeMatch[1].toLowerCase();
            var exactMatches = [];
            var relatedMatches = [];

            for (var i = 0; i < parsed.items.length; i++) {
                var item = parsed.items[i];
                var hay = ((item.slug || "") + " " + (item.title || "") + " " + (item.lang || "")).toLowerCase();
                if (hay.indexOf(targetCode) !== -1) {
                    exactMatches.push(item);
                } else {
                    relatedMatches.push(item);
                }
            }

            parsed.items = exactMatches.length > 0
                ? exactMatches.concat(relatedMatches.slice(0, 12))
                : parsed.items;
        }

        parsed.pagination = {
            currentPage: 1,
            totalPages: 1,
            totalItems: parsed.items ? parsed.items.length : 0,
            itemsPerPage: 20
        };

        return JSON.stringify(parsed);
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

function parseMovieDetail(htmlContent, pageUrl) {
    try {
        var html = String(htmlContent || "");
        var title = PluginUtils.getMeta(html, "og:title") || "";
        var thumb = PluginUtils.normalizeUrl(PluginUtils.getMeta(html, "og:image") || "", "https://123av.org");
        var desc = PluginUtils.getMeta(html, "og:description") || "";

        var coverMatch = html.match(/data-poster=["']([^"']+)["']/i) ||
                         html.match(/style="background-image:url\(['"]?([^'")]+cover\.jpg[^'")]+)['"]?\)"/i) ||
                         html.match(/background-image:url\(['"]?([^'")]+cover\.jpg[^'")]+)['"]?\)/i) ||
                         html.match(/src="([^"]+cover\.jpg[^"]*)"/i);
        if (coverMatch) {
            thumb = PluginUtils.normalizeUrl(coverMatch[1], "https://123av.org");
        } else if (!thumb || thumb.indexOf("logo-square.png") !== -1 || thumb.indexOf("logo") !== -1) {
            var coverGenericMatch = html.match(/https?:\/\/[^\s"'><]+?\/cover\.jpg[^\s"'><]*/i);
            if (coverGenericMatch) thumb = coverGenericMatch[0];
        }

        var releaseMatch = html.match(/<dt>(?:Release date|Ngày phát hành)<\/dt>\s*<dd>([^<]+)<\/dd>/i);
        var year = 0;
        if (releaseMatch) {
            var yr = parseInt(releaseMatch[1].substring(0, 4), 10);
            if (yr) year = yr;
        }

        var actorTags = [];
        var actorPlain = [];
        var seenActors = {};
        var actorPattern = /<a\b[^>]*href=["']([^"']*\/actresses\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        var match;
        while ((match = actorPattern.exec(html)) !== null) {
            var aHref = match[1].split("#")[0].trim();
            var aName = PluginUtils.cleanText(match[2]);
            if (!aName || aName.length < 2 || aName.length > 45 || /<img/i.test(match[2])) continue;
            if (PluginUtils.isRankingActressLink(aHref, aName)) continue;

            var aSlug = PluginUtils.toExactPathSlug(aHref, "actresses/");
            if (!aSlug) continue;
            if (!seenActors[aName.toLowerCase()]) {
                seenActors[aName.toLowerCase()] = true;
                actorPlain.push(aName);
                actorTags.push("[" + aName + "](" + aSlug + ")");
            }
        }

        var categoryTags = [];
        var seenGenres = {};
        var genrePattern = /<a\b[^>]*href=["']([^"']*\/genres\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        while ((match = genrePattern.exec(html)) !== null) {
            var gHref = match[1].split("#")[0].trim();
            var gName = PluginUtils.cleanText(match[2]);
            if (!gName || gName.length < 2) continue;
            var gSlug = PluginUtils.toExactPathSlug(gHref, "genres/");
            if (!seenGenres[gName.toLowerCase()]) {
                seenGenres[gName.toLowerCase()] = true;
                categoryTags.push("[" + gName + "](" + gSlug + ")");
            }
        }

        var combinedTags = [];
        if (categoryTags.length > 0) {
            var pickIdx = categoryTags.length >= 2 ? 1 : 0;
            var leadGenre = categoryTags[pickIdx];
            var remainingGenres = categoryTags.filter(function (_, idx) {
                return idx !== pickIdx;
            });
            combinedTags = [leadGenre].concat(actorTags, remainingGenres);
        } else {
            combinedTags = actorTags;
        }

        var director = "";
        var dirMatch = html.match(/<dt>(?:Maker|Nhà sản xuất)<\/dt>\s*<dd>[\s\S]*?href="[^"]*">([^<]+)<\/a>/i);
        if (dirMatch) director = PluginUtils.cleanText(dirMatch[1]);

        var slug = "";
        var canonicalUrl = "";
        var canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
        if (canonicalMatch) {
            canonicalUrl = canonicalMatch[1];
            var slugMatch = canonicalUrl.match(/\/(?:v\/)?([^\/?#]+)$/);
            if (slugMatch) slug = slugMatch[1];
        }
        if (!slug && pageUrl) {
            var pageSlugMatch = String(pageUrl).match(/\/([a-z0-9]+-[a-z0-9_-]+)(?:[?#].*)?$/i);
            if (pageSlugMatch) slug = pageSlugMatch[1];
        }

        var streamUrls = PluginUtils.extractStreamQuick(html);
        var detailSlugPath = slug ? ("vi/" + slug) : "";
        var episodes = [];
        for (var s = 0; s < streamUrls.length; s++) {
            var isC = streamUrls[s].indexOf("c.surrit.com") !== -1;
            episodes.push({
                id: streamUrls[s],
                name: isC ? "Full (c.surrit.com)" : "Full (surrit.com - Dự phòng)",
                slug: detailSlugPath || ("part-" + (s + 1)),
                url: streamUrls[s],
                link_m3u8: streamUrls[s]
            });
        }
        if (episodes.length === 0) {
            episodes.push({
                id: detailSlugPath,
                name: "Full",
                slug: detailSlugPath || "full"
            });
        }

        var servers = [{
            name: "Stream",
            episodes: episodes
        }];

        var suggestedMovies = PluginUtils.extractSuggestedMovies(html, slug, actorPlain);

        var cleanDesc = PluginUtils.cleanText(desc);
        if (actorPlain.length > 0 && cleanDesc.toLowerCase().indexOf(actorPlain.join(", ").toLowerCase()) === -1) {
            cleanDesc = "Diễn viên: " + actorPlain.join(", ") + (cleanDesc ? "\n" + cleanDesc : "");
        }

        return JSON.stringify({
            id: slug,
            title: PluginUtils.cleanText(title) || slug.toUpperCase(),
            posterUrl: thumb,
            backdropUrl: thumb,
            description: cleanDesc,
            year: year,
            rating: 0,
            quality: "HD",
            servers: servers,
            related: suggestedMovies,
            recommendations: suggestedMovies,
            similar: suggestedMovies,
            episode_current: "Full",
            lang: "Vi",
            category: combinedTags.join(", "),
            country: "Japan",
            director: director,
            casts: actorPlain.join(", ")
        });
    } catch (e) {
        return "null";
    }
}

function parseDetailResponse(htmlContent, pageUrl) {
    var html = String(htmlContent || "");
    var cleanPageUrl = String(pageUrl || "").trim();
    var streamUrl = "";

    if (/\.m3u8(?:[?#].*)?$/i.test(cleanPageUrl)) {
        streamUrl = cleanPageUrl;
    } else if (/^\s*#EXTM3U/i.test(html)) {
        var embedded = html.match(/https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*/i);
        streamUrl = embedded ? embedded[0] : cleanPageUrl;
    } else {
        var streamUrls = PluginUtils.extractStreamsFromHtml(html);
        streamUrl = streamUrls.length > 0 ? streamUrls[0] : "";
    }

    return JSON.stringify({
        url: streamUrl,
        isEmbed: false,
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Referer": "https://123av.org/"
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
